const { randomInt } = require("node:crypto");
const bcrypt = require("bcryptjs");
const ID_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function generateEmployeeId() {
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += ID_CHARS[randomInt(0, ID_CHARS.length)];
  }
  return `DPOS-${suffix}`;
}
const fields =
  "firstName lastName avatar countryIso countryCode mobileNumber address permanentAddress".split(
    " ",
  );
function isSafeImageUrl(url) {
  if (!url) return true;
  if (typeof url !== "string" || url.length > 512) return false;
  if (/^\/(api\/images|logo)\/[a-zA-Z0-9._-]+$/.test(url)) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
function profile(b, keys = fields) {
  return Object.fromEntries(
    keys
      .filter((k) => typeof b[k] === "string")
      .map((k) => [k, b[k].trim().slice(0, 512)]),
  );
}
function publicUser(u) {
  const p = {
    ...u.profile,
    twoFactor: {
      enabled: !!u.factor,
      method: u.factor,
      authenticatorConfigured: !!u.secret,
      emailEnabled: u.factor === "email",
      whatsappEnabled: u.factor === "whatsapp",
    },
  };
  return {
    ...p,
    name: [p.firstName, p.lastName].filter(Boolean).join(" ") || u.username,
    avatar: p.avatar || "/logo/dameosai.png",
    id: u.id,
    userId: u.id,
    username: u.username,
    email: u.email || "",
    department: u.department,
    status: u.enabled ? "Active" : "Disabled",
    hasPin: !!u.pin_hash,
  };
}
function business(auth) {
  const admin = [],
    staff = ["POS", "Kitchen"],
    pos = ["POS"];
  auth("get", "admin/submissions", admin, ({ sql }) =>
    sql("select * from submissions order by created_at desc"),
  );
  auth("post", "admin/accounts", admin, async ({ sql, u, b, check }) => {
    const { action, userId: id, values: v = {} } = b;
    check(
      id !== u.id || action === "update",
      400,
      "Cannot disable or delete yourself",
    );
    const [old] = await sql(
      "select * from accounts where id=$1 for update",
      id,
    );
    if (id === u.id) {
      check(
        !v.password &&
          v.department === u.department &&
          v.username === u.username,
        400,
        "Use your account settings for password changes",
      );
      const selfEmail = v.email?.trim().toLowerCase() || null;
      check(!selfEmail || /^\S+@\S+$/.test(selfEmail), 400, "Invalid email address");
      if (v.avatar !== undefined) {
        check(isSafeImageUrl(String(v.avatar || "").trim()), 400, "Invalid avatar URL");
      }
      const nextMobile = typeof v.mobileNumber === "string" ? v.mobileNumber.trim() : u.profile?.mobileNumber || "";
      const nextCountryCode = typeof v.countryCode === "string" ? v.countryCode.trim() : u.profile?.countryCode || "";
      const emailChanged = Boolean(u.email && selfEmail !== u.email);
      const mobileChanged = Boolean(
        u.profile?.mobileNumber &&
          (nextMobile !== u.profile.mobileNumber ||
            (u.profile?.countryCode && nextCountryCode !== u.profile.countryCode)),
      );
      if (emailChanged || mobileChanged) {
        check(
          typeof b.currentPassword === "string" &&
            Buffer.byteLength(b.currentPassword) <= 72 &&
            (await bcrypt.compare(b.currentPassword, u.password_hash)),
          400,
          "Confirm your current password to change your email or mobile number",
        );
      }
      const [updated] = await sql(
        "update accounts set profile=profile||$2::jsonb,email=$3 where id=$1 returning *",
        id,
        profile(v),
        selfEmail,
      );
      return publicUser(updated);
    }
    if (action === "create" || action === "update") {
      check(action === "create" ? !id : !!old);
      const username = (v.username || old?.username || "").trim().toLowerCase();
      const email = (v.email ?? old?.email ?? "").trim().toLowerCase() || null;
      check(
        /^[a-z0-9_.-]{3,64}$/.test(username) &&
          (!email || /^\S+@\S+$/.test(email)),
      );
      const p = {
        ...old?.profile,
        ...profile(v, [...fields, "terminal", "shift", "shiftTime", "role"]),
      };
      const department = v.department || old?.department;
      check(["Admin", "POS", "Kitchen", "User"].includes(department));
      check(!old || old.id !== "ADM-001" || department === "Admin");
      let hash = old?.password_hash;
      if (!old || v.password) {
        check(
          typeof v.password === "string" &&
            v.password.trim().length >= 8 &&
            Buffer.byteLength(v.password) <= 72,
          400,
          "Password must be at least 8 characters",
        );
        hash = await bcrypt.hash(v.password, 12);
      }
      if (!old) {
        let newId;
        for (let attempt = 0; attempt < 10; attempt++) {
          const candidate = generateEmployeeId();
          const [exists] = await sql("select 1 from accounts where id=$1", candidate);
          if (!exists) {
            newId = candidate;
            break;
          }
        }
        check(newId, 503, "Could not generate a unique employee ID");
        const [created] = await sql(
          "insert into accounts(id,username,email,department,profile,password_hash) values($1,$2,$3,$4,$5,$6) returning *",
          newId,
          username,
          email,
          department,
          p,
          hash,
        );
        return publicUser(created);
      }
      await sql(
        "update accounts set username=$2,email=$3,department=$4,profile=$5,password_hash=$6,must_change=must_change or $7,pin_hash=null where id=$1",
        id,
        username,
        email,
        department,
        p,
        hash,
        !!v.password,
      );
    } else {
      check(
        old &&
          old.id !== "ADM-001" &&
          ["delete", "toggle", "regenerateId"].includes(action),
      );
      if (action === "regenerateId") {
        let newId;
        for (let attempt = 0; attempt < 10; attempt++) {
          const candidate = generateEmployeeId();
          const [exists] = await sql("select 1 from accounts where id=$1", candidate);
          if (!exists) {
            newId = candidate;
            break;
          }
        }
        check(newId, 503, "Could not generate a unique employee ID");
        const [updated] = await sql(
          "update accounts set id=$2 where id=$1 returning *",
          id,
          newId,
        );
        await sql("delete from sessions where account=$1", newId);
        return { ok: true, user: publicUser(updated) };
      }
      if (action === "delete")
        await sql(
          "update accounts set enabled=false,profile='{\"archived\":true}',email=null,username=gen_random_uuid()::text,password_hash='',pin_hash=null where id=$1",
          id,
        );
      else await sql("update accounts set enabled=not enabled where id=$1", id);
    }
    await sql("delete from sessions where account=$1", id);
    return publicUser((await sql("select * from accounts where id=$1", id))[0]);
  });
  auth("post", "profile", null, async ({ sql, u, b, check, res }) => {
    const email = b.email?.trim().toLowerCase() || null;
    check(!email || /^\S+@\S+$/.test(email));
    if (b.avatar !== undefined) {
      check(isSafeImageUrl(String(b.avatar || "").trim()), 400, "Invalid avatar URL");
    }
    const nextMobile = typeof b.mobileNumber === "string" ? b.mobileNumber.trim() : u.profile?.mobileNumber || "";
    const nextCountryCode = typeof b.countryCode === "string" ? b.countryCode.trim() : u.profile?.countryCode || "";
    const emailChanged = Boolean(u.email && email !== u.email);
    const mobileChanged = Boolean(
      u.profile?.mobileNumber &&
        (nextMobile !== u.profile.mobileNumber ||
          (u.profile?.countryCode && nextCountryCode !== u.profile.countryCode)),
    );
    if (emailChanged || mobileChanged) {
      const ok =
        typeof b.currentPassword === "string" &&
        Buffer.byteLength(b.currentPassword) <= 72 &&
        (await bcrypt.compare(b.currentPassword, u.password_hash));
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
          await sql("delete from sessions where account=$1", u.id);
          res.status(429).json({ error: "Too many incorrect password attempts. Please sign in again." });
          return;
        }
        res.status(400).json({ error: "Confirm your current password to change your email or mobile number" });
        return;
      }
      await sql("delete from challenges where account=$1 and kind='login_lock'", u.id);
    }
    await sql(
      "update accounts set profile=profile||$2::jsonb,email=$3 where id=$1",
      u.id,
      profile(b),
      email,
    );
  });
  async function snapshotFor({ sql, u }) {
    const result = {
      user: publicUser(u),
      users: [],
      documents: [],
      orders: [],
      events: [],
    };
    if (u.department === "User") return result;
    // Read all collections from the same snapshot without serial network waits.
    const [snapshot] = await sql(
      `with visible_orders as (
        select o.*, a.username from orders o join accounts a on o.author=a.id
        where $2::text <> 'POS' or o.author=$1
      )
      select
        (select json_agg(staff) from (
          select id,username,email,department,profile,enabled,factor,
                 secret is not null as secret,pin_hash is not null as pin_hash
          from accounts where $2='Admin' and not(profile ? 'archived')
          order by created_at desc
        ) staff) as users,
        (select json_agg(d order by kind) from documents d) as documents,
        (select json_agg(o order by created_at desc) from visible_orders o) as orders,
        (select json_agg(entry order by happened desc) from (
          select e.*, s.event is not null as read, a.username
          from events e join visible_orders o on o.id=e.order_id
          join accounts a on a.id=e.actor
          left join seen s on s.event=e.id and s.account=$1
        ) entry) as events`,
      u.id,
      u.department,
    );
    result.users = (snapshot.users || []).map(publicUser);
    result.documents = snapshot.documents || [];
    result.orders = snapshot.orders || [];
    result.events = snapshot.events || [];
    return result;
  }
  auth("get", "state", null, snapshotFor);
  auth("post", "documents", pos, async ({ sql, u, b, check }) => {
    for (const [kind, { revision, data }] of Object.entries(b)) {
      check(
        ["categories", "products", "tables", "reservations"].includes(kind),
      );
      check(
        u.department === "Admin" || ["tables", "reservations"].includes(kind),
        403,
      );
      check(
        Array.isArray(data) &&
          data.every(
            (x) =>
              x &&
              typeof x.id === "string" &&
              (kind === "reservations"
                ? [
                    "guestName",
                    "phone",
                    "email",
                    "table",
                    "date",
                    "time",
                  ].every((field) => typeof x[field] === "string")
                : typeof x.name === "string" && x.name.trim()),
          ),
      );
      check(new Set(data.map((x) => x.id)).size === data.length);
      if (kind === "tables")
        check(
          data.every(
            (x) =>
              Number.isInteger(x.capacity) &&
              x.capacity > 0 &&
              ["Available", "Reserved", "Occupied"].includes(x.status),
          ),
        );
      if (kind === "products")
        check(
          data.every(
            (x) =>
              Number.isSafeInteger(x.price) &&
              x.price > 0 &&
              (x.image === undefined || isSafeImageUrl(x.image)),
          ),
          400,
          "Invalid product price or image URL",
        );
      const rows =
        revision === 0
          ? await sql(
              "insert into documents(kind,data) values($1,$2) on conflict do nothing returning revision",
              kind,
              JSON.stringify(data),
            )
          : await sql(
              "update documents set data=$2,revision=revision+1 where kind=$1 and revision=$3 returning revision",
              kind,
              JSON.stringify(data),
              revision,
            );
      check(rows.length, 409, "Data changed elsewhere. Reload and retry.");
    }
  });
  auth("post", "seen", staff, async ({ sql, b, u }) => {
    await sql(
      "insert into seen select $1,id from events where $2::uuid is null or id=$2 on conflict do nothing",
      u.id,
      b.id || null,
    );
  });
  auth("post", "orders", pos, async ({ sql, b, u, check }) => {
    const {
      cartItems,
      customerInfo: c,
      orderId,
      receiptNumber,
      paymentMethod,
      discount,
    } = b;
    check(
      Array.isArray(cartItems) &&
        cartItems.length > 0 &&
        cartItems.length <= 200 &&
        /^[A-Z0-9]{6}$/.test(orderId) &&
        /^\d{12}$/.test(receiptNumber),
    );
    const [menu] = await sql(
      "select data from documents where kind='products' for share",
    );
    const items = cartItems.map((i) => {
      const p = menu?.data.find((x) => x.id === i.id);
      check(
        p &&
          p.status !== "Sold out" &&
          p.price === i.price &&
          Number.isInteger(i.quantity) &&
          i.quantity > 0 &&
          i.quantity <= 999,
        409,
        "Menu changed or item unavailable",
      );
      const extras = Array.isArray(i.extras)
        ? i.extras.filter((x) => typeof x === "string").slice(0, 20).map((x) => x.slice(0, 64))
        : [];
      const allergies = Array.isArray(i.allergies)
        ? i.allergies.filter((x) => typeof x === "string").slice(0, 20).map((x) => x.slice(0, 64))
        : [];
      return {
        id: i.id,
        name: p.name,
        qty: i.quantity,
        price: p.price,
        notes: String(i.notes || "").slice(0, 512),
        extras,
        allergies,
      };
    });
    const subtotal = items.reduce((a, i) => a + i.qty * i.price, 0);
    const maxPct = Math.max(0, Math.min(100, Number(process.env.MAX_POS_DISCOUNT_PERCENT ?? 100)));
    const maxDiscount = u.department === "Admin" ? subtotal : (subtotal * maxPct) / 100;
    check(
      Number.isFinite(discount) &&
        discount >= 0 &&
        discount <= maxDiscount + 0.01 &&
        ["card", "cash", "qr"].includes(paymentMethod),
      400,
      discount > maxDiscount + 0.01
        ? `Discount exceeds allowed limit (${maxPct}%)`
        : "Invalid discount or payment method",
    );
    const tax = (subtotal * (paymentMethod === "card" ? 8 : 16)) / 100;
    const total = subtotal + tax - discount;
    check(Math.abs(total - b.total) < 0.01);
    const safeCustomer = c && typeof c === "object" ? c : {};
    const orderType = ["Dine in", "Takeaway", "Delivery"].includes(safeCustomer.orderType)
      ? safeCustomer.orderType
      : "Dine in";
    const data = {
      items,
      subtotal,
      tax,
      discount,
      total,
      paymentMethod,
      agentName: publicUser(u).name,
      tableNumber: String(
        safeCustomer.table && orderType === "Dine in" ? safeCustomer.table : orderType,
      ).slice(0, 64),
      customerName: String(safeCustomer.name || "Walk-in Guest").slice(0, 120),
      terminal: u.profile.terminal || u.username,
    };
    await sql(
      "insert into orders(id,receipt,author,data,changed_by) values($1,$2,$3,$4,$3)",
      orderId,
      receiptNumber,
      u.id,
      data,
    );
  });
  auth("post", "status", staff, async ({ sql, u, b, check }) => {
    const cancel = b.status === "Cancelled";
    check(cancel || ["Cooking", "Completed"].includes(b.status));
    check(
      u.department === "Admin" || u.department === (cancel ? "POS" : "Kitchen"),
      403,
    );
    const [o] = await sql("select * from orders where id=$1 for update", b.id);
    check(o && (u.department !== "POS" || o.author === u.id), 403);
    check(
      cancel
        ? ["Pending", "Cooking"].includes(o.status)
        : o.status === (b.status === "Cooking" ? "Pending" : "Cooking"),
      409,
      "Order status changed",
    );
    const patch = cancel
      ? { cancelReason: typeof b.reason === "string" ? b.reason.trim().slice(0, 512) : "" }
      : {};
    await sql(
      "update orders set status=$2,changed_by=$3,data=data||$4::jsonb where id=$1",
      b.id,
      b.status,
      u.id,
      patch,
    );
  });
  auth("get", "admin/subscription", ["Admin"], async ({ sql }) => {
    const [row] = await sql(
      "select id, package_type, price_pkr, currency, status, started_at, next_billing_date, facilities, updated_at from subscriptions order by updated_at desc limit 1",
    );
    return row || null;
  });
  return snapshotFor;
}
module.exports = { business, publicUser };
