const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { randomUUID, createHash, timingSafeEqual } = require("node:crypto");
const { rateLimit } = require("express-rate-limit");
const multer = require("multer");
const sharp = require("sharp");
const { business, publicUser } = require("./business");
const { verifyConnection, sendEmail, sendTemplateEmail } = require("./email");
const {
  getWhatsAppConfig,
  verifyWebhookSignature,
  handleWebhookEvent,
} = require("./whatsapp");
const digest = (s) => createHash("sha256").update(s).digest("hex");
function check(ok, status = 400, message = "Invalid request") {
  if (!ok)
    throw Object.assign(Error(message), { status, publicMessage: message });
}
const DUMMY_HASH = "$2b$12$CwTycUXWue0Thq9StjUM0uJ8r2b0u1K4mV9x3t1q2w3e4r5t6y7u8";
function safeEqualString(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const ah = createHash("sha256").update(a, "utf8").digest();
  const bh = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ah, bh);
}
function api(pool, key, origin, dev = false) {
  const app = express();
  app.disable("x-powered-by");
  app.get("/api/webhooks/whatsapp", (req, res) => {
    const { verifyToken } = getWhatsAppConfig();
    const mode = req.query["hub.mode"];
    const tokenParam = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    res.set("X-Content-Type-Options", "nosniff");
    if (verifyToken && mode === "subscribe" && safeEqualString(String(tokenParam || ""), verifyToken)) {
      return res.type("text/plain").status(200).send(String(challenge || ""));
    }
    return res.sendStatus(403);
  });
  app.post(
    "/api/webhooks/whatsapp",
    express.raw({ type: "application/json", limit: "256kb" }),
    (req, res) => {
      const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.from("");
      if (!verifyWebhookSignature(raw, req.headers["x-hub-signature-256"])) {
        return res.sendStatus(403);
      }
      try {
        const parsed = JSON.parse(raw.toString("utf8"));
        handleWebhookEvent(parsed);
      } catch {
        return res.sendStatus(400);
      }
      return res.sendStatus(200);
    },
  );
  app.use((req, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    });
    if (req.method !== "GET" && req.headers.origin !== origin)
      return res.status(403).json({ error: "Site origin does not match APP_ORIGIN." });
    next();
  });
  app.get("/api/health", (_, res) => res.json({ ok: true }));
  app.use(require("cookie-parser")(), express.json({ limit: "512kb" }));
  app.use(
    [
      "/api/login",
      "/api/password",
      "/api/pin",
      "/api/unlock",
      "/api/submit",
      "/api/recovery",
      "/api/factor",
      "/api/email",
      "/api/profile",
      "/api/profile/upload",
    ],
    rateLimit({ windowMs: 60000, limit: 15 }),
  );
  const cookie = {
    httpOnly: true,
    sameSite: "strict",
    secure: !dev,
    path: "/api",
  };
  function token(req, type) {
    try {
      const v = jwt.verify(req.cookies[type], key, {
        algorithms: ["HS256"],
        issuer: "dameos",
        audience: type,
      });
      return v.sid;
    } catch {
      return null;
    }
  }
  function route(method, path, fn) {
    app[method]("/api/" + path, async (req, res) => {
      const db = await pool.connect();
      try {
        // One round trip. Transaction-local settings cannot leak to the next borrower.
        await db.query("begin; set local role dameos_api; set local search_path=dameos,pg_catalog");
        const sql = async (q, ...p) => (await db.query(q, p)).rows;
        const result = await fn({ sql, req, res, b: req.body || {}, check });
        await db.query("commit");
        if (res.headersSent) return;
        if (Buffer.isBuffer(result)) return res.type("image/webp").send(result);
        res.json(result ?? { ok: true });
      } catch (e) {
        await db.query("rollback");
        throw e;
      } finally {
        db.release();
      }
    });
  }
  function issue(res, sid) {
    const refresh = jwt.sign({ sid }, key, {
      issuer: "dameos",
      audience: "refresh",
      jwtid: randomUUID(),
      expiresIn: "7d",
    });
    const access = jwt.sign({ sid }, key, {
      issuer: "dameos",
      audience: "access",
      expiresIn: "10m",
    });
    res.cookie("refresh", refresh, { ...cookie, maxAge: 604800000 });
    res.cookie("access", access, { ...cookie, maxAge: 600000 });
    return digest(refresh);
  }
  route("post", "login", async ({ sql, b, res }) => {
    check(
      typeof b.identifier === "string" &&
        typeof b.password === "string" &&
        Buffer.byteLength(b.password) <= 72,
    );
    const [u] = await sql(
      "select * from accounts where enabled and (username=$1 or email=$1) for update",
      b.identifier.trim().toLowerCase(),
    );
    if (u) {
      const [lockRow] = await sql(
        "select attempts, greatest(0, ceil(extract(epoch from (expires - now()))))::int as remaining from challenges where account=$1 and kind='login_lock' and expires > now()",
        u.id,
      );
      if (lockRow && lockRow.attempts >= 5 && lockRow.remaining > 0) {
        const mins = Math.floor(lockRow.remaining / 60);
        const secs = lockRow.remaining % 60;
        res.status(429).json({
          error: `Too many failed attempts. Please wait ${mins}:${String(secs).padStart(2, "0")} before trying again.`,
          retryAfter: lockRow.remaining,
        });
        return;
      }
    }
    const passwordOk = await bcrypt.compare(b.password, u ? u.password_hash : DUMMY_HASH);
    const validPassword =
      u && (dev || u.id !== "ADM-001" || !u.must_change) && passwordOk;
    if (!validPassword) {
      if (u) {
        const [updated] = await sql(
          `insert into challenges(account,kind,digest,expires,attempts)
           values($1,'login_lock','',now()+interval '5 minutes',1)
           on conflict(account,kind) do update set
             attempts = case when challenges.expires <= now() then 1 else challenges.attempts + 1 end,
             expires = case
               when challenges.expires <= now() or challenges.attempts + 1 >= 5
                 then now() + interval '5 minutes'
               else challenges.expires
             end
           returning attempts, greatest(0, ceil(extract(epoch from (expires - now()))))::int as remaining`,
          u.id,
        );
        if (updated && updated.attempts >= 5) {
          const remaining = Math.max(1, updated.remaining || 300);
          res.status(429).json({
            error: "Too many failed attempts. Account login is locked for 5:00 minutes.",
            retryAfter: remaining,
          });
          return;
        }
      }
      res.status(401).json({ error: "Invalid credentials or inactive account" });
      return;
    }
    if (!(await secondFactor(sql, u, b, check))) {
      if (b.code) {
        const [updated] = await sql(
          `insert into challenges(account,kind,digest,expires,attempts)
           values($1,'login_lock','',now()+interval '5 minutes',1)
           on conflict(account,kind) do update set
             attempts = case when challenges.expires <= now() then 1 else challenges.attempts + 1 end,
             expires = case
               when challenges.expires <= now() or challenges.attempts + 1 >= 5
                 then now() + interval '5 minutes'
               else challenges.expires
             end
           returning attempts, greatest(0, ceil(extract(epoch from (expires - now()))))::int as remaining`,
          u.id,
        );
        if (updated && updated.attempts >= 5) {
          const remaining = Math.max(1, updated.remaining || 300);
          res.status(429).json({
            error: "Too many failed attempts. Account login is locked for 5:00 minutes.",
            retryAfter: remaining,
          });
          return;
        }
      }
      return { challenge: true, error: b.code ? "Invalid code" : null };
    }
    await sql("delete from challenges where account=$1 and kind='login_lock'", u.id);
    const sid = randomUUID();
    await sql(
      "with expired as (delete from sessions where expires<=now()) insert into sessions(id,account,digest,expires) values($1,$2,$3,now()+interval '7 days')",
      sid,
      u.id,
      issue(res, sid),
    );
    const initialState =
      b.includeDashboard === true && u.department === "Admin" && !u.must_change
        ? await snapshotFor({ sql, u })
        : undefined;
    return { ok: true, user: publicUser(u), mustChange: u.must_change, initialState };
  });
  route("post", "refresh", async ({ req, res, sql }) => {
    const sid = token(req, "refresh");
    check(sid, 401);
    const rows = await sql(
      "select id from sessions where id=$1 and digest=$2 and expires>now() for update",
      sid,
      digest(req.cookies.refresh),
    );
    check(rows.length, 401);
    await sql(
      "update sessions set digest=$2 where id=$1",
      sid,
      issue(res, sid),
    );
  });
  route("post", "logout", async ({ req, res, sql }) => {
    await sql(
      "delete from sessions where id=$1 or id=$2",
      token(req, "refresh"),
      token(req, "access"),
    );
    for (const n of ["access", "refresh"]) res.clearCookie(n, cookie);
  });
  route("post", "submit/:kind", async ({ req, b, sql }) => {
    check(
      ["contact", "privacy", "newsletter", "post"].includes(req.params.kind) &&
        Object.keys(b).length &&
        JSON.stringify(b).length <= 16000 &&
        Object.values(b).every((x) => typeof x === "string"),
    );
    const required = {
      contact: ["firstName", "email", "message"],
      privacy: ["email", "name", "requestType"],
      post: ["authorName", "postBody"],
      newsletter: ["email"],
    };
    check(
      required[req.params.kind].every((k) => b[k]?.trim()) &&
        (!b.email || /^[^@\s]+@[^@\s]+$/.test(b.email)),
    );
    const allowedFields = {
      contact: ["firstName", "lastName", "email", "phone", "subject", "company", "message"],
      privacy: ["email", "name", "requestType", "details", "message"],
      post: ["authorName", "authorEmail", "postTitle", "postBody", "category"],
      newsletter: ["email"],
    };
    const clean = Object.fromEntries(
      allowedFields[req.params.kind]
        .filter((k) => typeof b[k] === "string")
        .map((k) => [k, b[k].trim().slice(0, 4000)]),
    );
    await sql(
      "insert into submissions(kind,data) values($1,$2)",
      req.params.kind,
      clean,
    );
  });
  function auth(method, path, roles, fn) {
    route(method, path, async (ctx) => {
      const { req, sql, b } = ctx;
      const sid = token(req, "access");
      check(sid, 401, "Please sign in");
      const [u] = await sql(
        "select a.*,s.locked from sessions s join accounts a on a.id=s.account where s.id=$1 and s.expires>now() and a.enabled for share of a",
        sid,
      );
      check(u, 401);
      check(!u.locked || path === "unlock", 403, "Terminal locked");
      check(
        !u.must_change || path === "password",
        403,
        "Change password first",
      );
      check(
        !roles || u.department === "Admin" || roles.includes(u.department),
        403,
        "Access denied",
      );
      return fn({ ...ctx, u, sid });
    });
  }
  auth("post", "password", null, async ({ sql, b, u, sid, res }) => {
    const ok =
      typeof b.current === "string" &&
      Buffer.byteLength(b.current) <= 72 &&
      (await bcrypt.compare(b.current, u.password_hash));
    if (!ok) {
      const [updated] = await sql(
        `insert into challenges(account,kind,digest,expires,attempts)
         values($1,'login_lock','',now()+interval '5 minutes',1)
         on conflict(account,kind) do update set
           attempts = case when challenges.expires <= now() then 1 else challenges.attempts + 1 end,
           expires = case
             when challenges.expires <= now() or challenges.attempts + 1 >= 5
               then now() + interval '5 minutes'
             else challenges.expires
           end
         returning attempts`,
        u.id,
      );
      if (updated && updated.attempts >= 5) {
        await sql("delete from sessions where id=$1", sid);
        for (const n of ["access", "refresh"]) res.clearCookie(n, cookie);
        res.status(429).json({ error: "Too many incorrect password attempts. Please sign in again." });
        return;
      }
      res.status(400).json({ error: "Incorrect current password" });
      return;
    }
    await sql("delete from challenges where account=$1 and kind='login_lock'", u.id);
    check(
      typeof b.password === "string" &&
        b.password.trim().length >= 8 &&
        Buffer.byteLength(b.password) <= 72 &&
        b.password !== b.current,
      400,
      "Choose a new password of at least 8 characters",
    );
    await sql(
      "update accounts set password_hash=$2,must_change=false where id=$1",
      u.id,
      await bcrypt.hash(b.password, 12),
    );
    await sql("delete from sessions where account=$1", u.id);
  });
  auth("post", "pin", null, async ({ sql, b, u, sid, res }) => {
    check(
      typeof b.pin === "string" && /^\d{4,6}$/.test(b.pin),
      400,
      "PIN must be 4 to 6 digits",
    );
    const ok =
      typeof b.current === "string" &&
      Buffer.byteLength(b.current) <= 72 &&
      (await bcrypt.compare(b.current, u.pin_hash || u.password_hash));
    if (!ok) {
      const [updated] = await sql(
        `insert into challenges(account,kind,digest,expires,attempts)
         values($1,'pin_lock','',now()+interval '5 minutes',1)
         on conflict(account,kind) do update set
           attempts = case when challenges.expires <= now() then 1 else challenges.attempts + 1 end,
           expires = case
             when challenges.expires <= now() or challenges.attempts + 1 >= 5
               then now() + interval '5 minutes'
             else challenges.expires
           end
         returning attempts`,
        u.id,
      );
      if (updated && updated.attempts >= 5) {
        await sql("delete from sessions where id=$1", sid);
        for (const n of ["access", "refresh"]) res.clearCookie(n, cookie);
        res.status(429).json({ error: "Too many incorrect attempts. Please sign in again." });
        return;
      }
      res.status(400).json({ error: "Enter current PIN or account password for first setup" });
      return;
    }
    await sql("delete from challenges where account=$1 and kind='pin_lock'", u.id);
    await sql(
      "update accounts set pin_hash=$2 where id=$1",
      u.id,
      await bcrypt.hash(b.pin, 12),
    );
  });
  auth("post", "lock", null, async ({ sql, sid, u }) => {
    if (!u.pin_hash) {
      await sql("delete from sessions where id=$1", sid);
      return { password: true };
    }
    await sql("update sessions set locked=true where id=$1", sid);
  });
  auth("post", "unlock", null, async ({ sql, sid, b, u, res }) => {
    check(
      u.locked &&
        u.pin_hash &&
        typeof b.username === "string" &&
        typeof b.pin === "string" &&
        Buffer.byteLength(b.pin) <= 72,
      400,
      "Incorrect username or PIN",
    );
    const valid =
      u.username === b.username && (await bcrypt.compare(b.pin, u.pin_hash));
    if (!valid) {
      const [updated] = await sql(
        `insert into challenges(account,kind,digest,expires,attempts)
         values($1,'pin_lock','',now()+interval '5 minutes',1)
         on conflict(account,kind) do update set
           attempts = case when challenges.expires <= now() then 1 else challenges.attempts + 1 end,
           expires = case
             when challenges.expires <= now() or challenges.attempts + 1 >= 5
               then now() + interval '5 minutes'
             else challenges.expires
           end
         returning attempts`,
        u.id,
      );
      if (updated && updated.attempts >= 5) {
        await sql("delete from sessions where id=$1", sid);
        await sql("delete from challenges where account=$1 and kind='pin_lock'", u.id);
        for (const n of ["access", "refresh"]) res.clearCookie(n, cookie);
        res.status(429).json({ error: "Too many incorrect PIN attempts. Please sign in again." });
        return;
      }
      res.status(400).json({ error: "Incorrect username or PIN" });
      return;
    }
    await sql("delete from challenges where account=$1 and kind='pin_lock'", u.id);
    await sql("update sessions set locked=false where id=$1", sid);
  });
  const upload = multer({
    limits: { fileSize: 2097152, files: 1, fields: 2, fieldSize: 256 },
  }).single("file");
  auth("post", "profile/upload", null, async ({ req, res, sql, u }) => {
    await new Promise((resolve, reject) =>
      upload(req, res, (e) => (e ? reject(e) : resolve())),
    );
    check(req.file);
    const img = sharp(req.file.buffer, { limitInputPixels: 16000000 });
    check(["png", "jpeg", "webp"].includes((await img.metadata()).format));
    const image = await img
      .rotate()
      .resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer();
    const [row] = await sql(
      "insert into uploads(owner_id,image) values($1,$2) returning id",
      u.id,
      image,
    );
    return { url: "/api/images/" + row.id };
  });
  auth("get", "images/:id", null, async ({ sql, req, u }) => {
    const [file] = await sql(
      "select image from uploads where id=$1 and (owner_id=$2 or $3='Admin' or exists(select from documents d,jsonb_array_elements(d.data) p where kind='products' and p->>'image'=$4))",
      req.params.id,
      u.id,
      u.department,
      "/api/images/" + req.params.id,
    );
    check(file, 404);
    return Buffer.from(file.image);
  });
  const isEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  auth("post", "email/verify", ["Admin"], async () => {
    try {
      return await verifyConnection();
    } catch {
      check(false, 503, "SMTP verification failed");
    }
  });
  auth("post", "email/send", ["Admin"], async ({ b }) => {
    check(isEmail(b.to), 400, "Valid recipient email is required");
    if (b.cc !== undefined) check(isEmail(b.cc), 400, "Invalid CC email");
    if (b.bcc !== undefined) check(isEmail(b.bcc), 400, "Invalid BCC email");
    if (b.template) {
      check(typeof b.template === "string" && b.template.length <= 64, 400, "Invalid template");
      return sendTemplateEmail({
        to: b.to.trim(),
        template: b.template,
        data: b.data && typeof b.data === "object" ? b.data : {},
        cc: b.cc?.trim(),
        bcc: b.bcc?.trim(),
      });
    }
    check(
      typeof b.subject === "string" && b.subject.trim().length > 0 && b.subject.length <= 200,
      400,
      "Subject is required (max 200 chars)",
    );
    check(
      (typeof b.text === "string" && b.text.length <= 20000) ||
        (typeof b.html === "string" && b.html.length <= 50000),
      400,
      "Email body is required and within size limits",
    );
    return sendEmail({
      to: b.to.trim(),
      subject: b.subject.trim(),
      text: typeof b.text === "string" ? b.text : undefined,
      html: typeof b.html === "string" ? b.html : undefined,
      cc: b.cc?.trim(),
      bcc: b.bcc?.trim(),
    });
  });
  const secondFactor = require("./factors").factors(route, auth, key);
  const snapshotFor = business(auth);
  app.use((err, req, res, next) => {
    res.removeHeader("Set-Cookie");
    const code =
      err.code === "23505"
        ? 409
        : err instanceof multer.MulterError
          ? 413
          : err.status || 500;
    res.status(code).json({
      error:
        err.publicMessage ||
        (code === 409
          ? "Duplicate entry"
          : "Request failed. Check service configuration or input."),
    });
  });
  return app;
}
module.exports = { api };
