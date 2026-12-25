const { randomInt, randomBytes, createHmac } = require("node:crypto");
const { Secret, TOTP } = require("otpauth");
const QR = require("qrcode");
const bcrypt = require("bcryptjs");
const { isEmailConfigured, sendTemplateEmail } = require("./email");
const {
  getWhatsAppConfig,
  isWhatsAppConfigured,
  sendWhatsAppOtp,
} = require("./whatsapp");
function factors(route, auth, key) {
  const hash = (s) => createHmac("sha256", key).update(s).digest("hex");
  const totp = (u, secret) =>
    new TOTP({
      issuer: "DameosPOS",
      label: u.username,
      secret: Secret.fromBase32(secret),
    });
  async function send(sql, u, kind, channel, check) {
    check(channel === "email" || channel === "whatsapp", 400, "Invalid delivery channel");

    if (channel === "whatsapp") {
      const cfg = getWhatsAppConfig();
      check(
        isWhatsAppConfigured(),
        503,
        "WhatsApp delivery is not configured. Contact an administrator.",
      );
      if (!u || !u?.profile?.mobileNumber) return;

      const [recent] = await sql(
        "select 1 from challenges where account=$1 and kind=$2 and expires > now() + ($3 * interval '1 minute') - ($4 * interval '1 second')",
        u.id,
        kind,
        cfg.otpExpiryMinutes,
        cfg.otpResendCooldown,
      );
      check(!recent, 429, "Please wait before requesting another verification code.");

      const code = String(randomInt(100000, 1000000));

      await sql(
        "insert into challenges(account,kind,digest,expires,attempts) values($1,$2,$3,now() + ($4 * interval '1 minute'),0) on conflict(account,kind) do update set digest=excluded.digest,expires=excluded.expires,attempts=0",
        u.id,
        kind,
        hash(code),
        cfg.otpExpiryMinutes,
      );

      await sendWhatsAppOtp({
        to: u.profile.mobileNumber,
        countryCode: u.profile.countryCode || "",
        code,
      });
      return;
    }

    check(
      isEmailConfigured(),
      503,
      "Email delivery is not configured. Contact an administrator.",
    );
    const to = u?.email;
    if (!to) return;
    const [recentEmail] = await sql(
      "select 1 from challenges where account=$1 and kind=$2 and expires > now() + interval '5 minutes' - interval '60 seconds'",
      u.id,
      kind,
    );
    check(!recentEmail, 429, "Please wait before requesting another verification code.");
    const code = String(randomInt(100000, 1000000));
    await sql(
      "insert into challenges(account,kind,digest,expires,attempts) values($1,$2,$3,now()+interval '5 minutes',0) on conflict(account,kind) do update set digest=excluded.digest,expires=now()+interval '5 minutes',attempts=0",
      u.id,
      kind,
      hash(code),
    );
    try {
      await sendTemplateEmail({
        to,
        template: kind === "recovery" ? "passwordReset" : "otp",
        data: {
          code,
          expiresMinutes: 5,
          recipientName: u?.profile?.name || u?.username,
          brandName: "DameosPOS",
        },
      });
    } catch {
      check(false, 503, "Email delivery failed");
    }
  }
  async function verify(sql, u, kind, code) {
    if (!u || typeof code !== "string") return false;
    const [row] = await sql(
      "update challenges set attempts=attempts+1 where account=$1 and kind=$2 and attempts<5 and expires>now() returning digest",
      u.id,
      kind,
    );
    if (!row || row.digest !== hash(code)) return false;
    await sql(
      "delete from challenges where account=$1 and kind=$2",
      u.id,
      kind,
    );
    return true;
  }
  route("post", "recovery/:step", async ({ sql, b, req, check }) => {
    const [u] = await sql(
      "select * from accounts where enabled and not must_change and (username=$1 or email=$1) for update",
      String(b.identifier).trim().toLowerCase(),
    );
    const { step } = req.params;
    if (step === "send") return send(sql, u, "recovery", b.channel, check);
    if (step === "verify") {
      if (!(await verify(sql, u, "recovery", b.code)))
        return { error: "Invalid or expired code" };
      const token = randomBytes(32).toString("hex");
      await sql(
        "insert into challenges(account,kind,digest) values($1,'reset',$2) on conflict(account,kind) do update set digest=excluded.digest,expires=now()+interval '5 minutes',attempts=0",
        u.id,
        hash(token),
      );
      return { token };
    }
    check(
      step === "reset" &&
        typeof b.password === "string" &&
        b.password.trim().length >= 8 &&
        Buffer.byteLength(b.password) <= 72,
      400,
      "Password must be at least 8 characters",
    );
    if (!(await verify(sql, u, "reset", b.token)))
      return { error: "Expired password reset" };
    await sql(
      "update accounts set password_hash=$2,pin_hash=null where id=$1",
      u.id,
      await bcrypt.hash(b.password, 12),
    );
    await sql("delete from sessions where account=$1", u.id);
  });
  auth("post", "factor/setup", null, async ({ sql, u }) => {
    const secret = new Secret({ size: 20 }).base32;
    await sql("update accounts set pending=$2 where id=$1", u.id, secret);
    return { secret, qr: await QR.toDataURL(totp(u, secret).toString()) };
  });
  auth("post", "factor/save", null, async ({ sql, u, b, check, sid, res }) => {
    const method = b.enabled ? b.method : null;
    check(!method || ["authenticator", "whatsapp", "email"].includes(method));
    const replacingFactor =
      u.factor && (u.factor !== method || (method === "authenticator" && Boolean(b.code)));
    if (replacingFactor) {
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
          await sql("delete from sessions where id=$1", sid);
          res.status(429).json({ error: "Too many incorrect password attempts. Please sign in again." });
          return;
        }
        res.status(400).json({ error: "Confirm your current password to change or disable 2-Step Authentication" });
        return;
      }
      await sql("delete from challenges where account=$1 and kind='login_lock'", u.id);
    }
    if (method === "authenticator" && (b.code || !u.secret))
      check(
        u.pending &&
          typeof b.code === "string" &&
          totp(u, u.pending).validate({ token: b.code, window: 1 }) !== null,
        400,
        "Verify your setup code first",
      );
    if (method === "whatsapp")
      check(
        isWhatsAppConfigured() && u.profile?.mobileNumber,
        400,
        "WhatsApp delivery or mobile number missing",
      );
    if (method === "email")
      check(
        isEmailConfigured() && u.email,
        400,
        "Email delivery or email address missing",
      );
    await sql(
      "update accounts set factor=$2,secret=$3,pending=null where id=$1",
      u.id,
      method,
      method === "authenticator" ? (b.code ? u.pending : u.secret) : null,
    );
  });
  return async (sql, u, b, check) => {
    if (!u.factor) return true;
    if (!b.code) {
      if (u.factor !== "authenticator")
        await send(sql, u, "login", u.factor, check);
      return false;
    }
    if (u.factor === "authenticator")
      return (
        typeof b.code === "string" &&
        totp(u, u.secret).validate({ token: b.code, window: 1 }) !== null
      );
    return verify(sql, u, "login", b.code);
  };
}
module.exports = { factors };
