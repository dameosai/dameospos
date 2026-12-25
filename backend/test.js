const { test } = require("node:test");
const assert = require("node:assert/strict");
const { PGlite } = require("@electric-sql/pglite");
const { readFileSync } = require("node:fs");
const { randomBytes } = require("node:crypto");
const { api } = require("./routes/api");
test("private PostgreSQL bootstrap, role checks and session rotation", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec("create role anon; create role authenticated;");
  const current = randomBytes(16).toString("hex");
  const schema = readFileSync("database.sql", "utf8").replace(
    /\$2b\$12\$[./A-Za-z0-9]{53}/,
    require("bcryptjs").hashSync(current, 10),
  );
  await db.exec(schema);
  await db.exec("update dameos.accounts set must_change=true where id='ADM-001'");
  await db.exec(schema);
  const pool = {
    connect: async () => ({
      query: (q, p) => p ? db.query(q, p) : db.exec(q),
      release() {},
    }),
  };
  const origin = "http://localhost";
  const server = api(
    pool,
    randomBytes(48).toString("hex"),
    origin,
    true,
  ).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  let cookie = "";
  async function call(path, body, status = 200) {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method: body ? "POST" : "GET",
        headers: { cookie, origin, "content-type": "application/json" },
        body: JSON.stringify(body ?? undefined),
      },
    );
    const value = await res.json();
    assert.equal(res.status, status, path + JSON.stringify(value.error));
    if (res.headers.has("set-cookie"))
      cookie = res.headers
        .getSetCookie()
        .map((c) => c.split(";")[0])
        .join("; ");
    return value;
  }
  await call("state", null, 401);
  const identifier = "talhabangyal",
    password = randomBytes(6).toString("hex");
  assert.equal(
    (await call("login", { identifier, password: current })).mustChange,
    false,
  );
  assert.equal((await call("state")).user.department, "Admin");
  await call("password", { current, password });
  await call("state", null, 401);
  await db.exec(schema);
  const adminLogin = await call("login", { identifier, password, includeDashboard: true });
  assert.deepEqual(adminLogin.initialState, await call("state"));
  assert.equal((await call("state")).users.length, 1);
  const createdStaff = await call("admin/accounts", {
    action: "create",
    values: { department: "POS", username: "testoperator", password },
  });
  assert.match(createdStaff.id, /^DPOS-[A-Z0-9]{4}$/);
  const regen = await call("admin/accounts", {
    action: "regenerateId",
    userId: createdStaff.userId || createdStaff.id,
  });
  const nextId = regen.user.userId || regen.user.id;
  assert.match(nextId, /^DPOS-[A-Z0-9]{4}$/);
  assert.notEqual(nextId, createdStaff.userId || createdStaff.id);
  const product = {
    id: "p",
    name: "Test",
    category: "food",
    price: 100,
    status: "Available",
  };
  await db.query("select dameos.add_dining_table('Test',2,'Main')");
  assert.equal((await call("state")).documents[0].data.length, 1);
  const form = new FormData();
  const png = await require("sharp")({
    create: { width: 2, height: 2, channels: 3, background: "blue" },
  })
    .png()
    .toBuffer();
  form.set("file", new Blob([png], { type: "image/png" }), "test.png");
  const base = "http://127.0.0.1:" + server.address().port;
  const response = await fetch(base + "/api/profile/upload", {
    method: "POST",
    body: form,
    headers: { cookie, origin },
  });
  assert.equal(response.status, 200);
  const image = await fetch(base + (await response.json()).url, {
    headers: { cookie },
  });
  assert.equal(image.headers.get("content-type"), "image/webp");
  await call("documents", {
    products: { revision: 0, data: [product] },
    categories: { revision: 0, data: [{ name: "food", id: "c" }] },
  });
  await call("orders", {
    customerInfo: { orderType: "Takeaway" },
    orderId: "XX0123",
    receiptNumber: "123456789012",
    cartItems: [{ ...product, quantity: 1 }],
    paymentMethod: "card",
    discount: 0,
    total: 108,
  });
  await call("status", { id: "XX0123", status: "Cooking" });
  await call("status", { id: "XX0123", status: "Completed" });
  const snapshot = await call("state");
  assert.equal(snapshot.events.length, 3);
  assert.equal(snapshot.orders[0].status, "Completed");
  await call("seen", {});
  assert.ok((await call("state")).events.every((x) => x.read));
  await call("submit/newsletter", { email: "test@example.invalid" });
  assert.equal((await call("admin/submissions")).length, 1);
  await call("pin", { current: password, pin: "897614" });
  await call("lock", {});
  await call("state", null, 403);
  await call("unlock", { username: identifier, pin: "897614" });
  await call("refresh", {});
  await call("logout", {});
  await call("state", null, 401);
  const staffLogin = await call("login", { identifier: "testoperator", password, includeDashboard: true });
  assert.equal(staffLogin.initialState, undefined);
  await call("state", null, 403);
  const next = randomBytes(6).toString("hex");
  await call("password", { current: password, password: next });
  await call("login", { identifier: "testoperator", password: next });
  await call("admin/submissions", null, 403);
  await call("admin/accounts", { action: "create" }, 403);
  assert.deepEqual((await call("state")).users, []);
  await call("documents", { products: { revision: 1, data: [] } }, 403);
  const email = "test@example.invalid";
  await call("profile", { email });
  assert.equal((await call("state")).user.email, email);
  await call("profile", { email: "attacker@example.invalid" }, 400);
  const { TOTP, Secret } = require("otpauth");
  const setup = await call("factor/setup", {});
  const otp = new TOTP({ secret: Secret.fromBase32(setup.secret) });
  await call("factor/save", {
    enabled: true,
    method: "authenticator",
    code: otp.generate(),
  });
  assert.ok((await call("state")).user.twoFactor.enabled);
  await call("factor/save", { enabled: false }, 400);

  const { setTransporterForTest } = require("./services/email");
  process.env.SMTP_PASS = "test-smtp-pass";
  let code;
  let lastMail;
  setTransporterForTest({
    async verify() {
      return true;
    },
    async sendMail(mail) {
      lastMail = mail;
      const match = String(mail.text || "").match(/\b(\d{6})\b/);
      if (match) code = match[1];
      return { messageId: "test-msg-id", accepted: [mail.to], rejected: [] };
    },
  });
  server.removeAllListeners("request").on("request", api(pool, randomBytes(48).toString("hex"), origin, true));
  await call("recovery/send", { identifier: email, channel: "whatsapp" }, 503);

  process.env.WHATSAPP_API_VERSION = "v21.0";
  process.env.WHATSAPP_ACCESS_TOKEN = "test-wa-token";
  process.env.WHATSAPP_PHONE_NUMBER_ID = "1234567890";
  process.env.WHATSAPP_VERIFY_TOKEN = "test-verify-token";
  process.env.WHATSAPP_APP_SECRET = "test-app-secret";

  let waCode;
  let waPayload;
  const originalFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (String(url).startsWith("https://graph.facebook.com/")) {
      waPayload = JSON.parse(init.body);
      waCode = waPayload.template.components[0].parameters[0].text;
      return new Response(JSON.stringify({ messages: [{ id: "wamid.test" }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return originalFetch(url, init);
  });

  const c = await pool.connect();
  await c.query(
    "update dameos.accounts set profile = profile || '{\"countryCode\":\"+92\",\"mobileNumber\":\"3001234567\"}'::jsonb where email=$1",
    [email],
  );
  c.release();
  await call("recovery/send", { identifier: email, channel: "whatsapp" });
  assert.equal(waPayload.template.name, "password_recovery");
  assert.equal(waPayload.template.language.code, "en_US");
  assert.match(waCode, /^\d{6}$/);
  assert.equal(waPayload.template.components[1].parameters[0].text, waCode);
  await call("recovery/send", { identifier: email, channel: "whatsapp" }, 429);

  const { normalizePhoneNumber, verifyWebhookSignature } = require("./services/whatsapp");
  assert.equal(normalizePhoneNumber("300-1234567", "+92"), "923001234567");
  assert.throws(() => normalizePhoneNumber("123"), /Invalid phone number/);
  const sampleBody = Buffer.from(JSON.stringify({ entry: [] }));
  const sig =
    "sha256=" +
    require("node:crypto")
      .createHmac("sha256", "test-app-secret")
      .update(sampleBody)
      .digest("hex");
  assert.equal(verifyWebhookSignature(sampleBody, sig), true);
  assert.equal(verifyWebhookSignature(sampleBody, "sha256=bad"), false);

  const c2 = await pool.connect();
  await c2.query("delete from dameos.challenges where kind='recovery'");
  c2.release();
  await call("recovery/send", { identifier: email, channel: "email" });
  await call("recovery/send", { identifier: email, channel: "email" }, 429);
  assert.ok(lastMail.subject.includes("DameosPOS"));
  assert.ok(lastMail.html.includes("cid:dameospos-logo"));
  assert.ok(lastMail.attachments?.some((a) => a.cid === "dameospos-logo"));
  const reset = await call("recovery/verify", { identifier: email, code });
  assert.ok(reset.token);
  assert.ok(
    (
      await call("recovery/reset", {
        identifier: email,
        token: reset.token,
        password,
      })
    ).ok,
  );
  await call("state", null, 401);

  const lockApp = api(pool, randomBytes(48).toString("hex"), origin, true);
  server.removeAllListeners("request").on("request", lockApp);
  const c3 = await pool.connect();
  await c3.query("delete from dameos.challenges where kind='login_lock'");
  c3.release();
  for (let i = 0; i < 4; i++) {
    await call("login", { identifier: email, password: "wrong-password" }, 401);
  }
  const lockedRes = await call("login", { identifier: email, password: "wrong-password" }, 429);
  assert.ok(lockedRes.retryAfter > 0 && lockedRes.retryAfter <= 300);
  await call("login", { identifier: email, password }, 429);

  const forms = api(pool, randomBytes(48).toString("hex"), origin, true);
  server.removeAllListeners("request").on("request", forms);
  await call("submit/contact", { email, firstName: "Test", message: "Test" });
  await call("submit/privacy", {
    email,
    name: "Test",
    requestType: "deletion",
  });
  await call("submit/post", { authorName: "Test", postBody: "Test" });
});
