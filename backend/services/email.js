const fs = require("node:fs");
const path = require("node:path");
const nodemailer = require("nodemailer");

const LOGO_PATH = path.join(process.cwd(), "public", "logo", "dameosai.png");
const LOGO_CID = "dameospos-logo";

let cachedTransporter = null;
let customTransporter = null;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER || "support@dameosai.com";
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || "no-reply@dameosai.com";
  const fromName = process.env.SMTP_FROM_NAME || "No Reply";

  return { host, port, user, pass, from, fromName };
}

function isEmailConfigured() {
  const { host, port, user, pass, from } = getSmtpConfig();
  return Boolean(host && port && user && pass && from);
}

function getTransporter() {
  if (customTransporter) return customTransporter;
  if (cachedTransporter) return cachedTransporter;

  const { host, port, user, pass } = getSmtpConfig();
  if (!pass) {
    throw Object.assign(new Error("SMTP_PASS is not configured"), {
      status: 503,
      publicMessage: "Email delivery is not configured. Contact an administrator.",
    });
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user, pass },
    tls: {
      minVersion: "TLSv1.2",
    },
  });

  return cachedTransporter;
}

/**
 * Allows tests to inject a mock Nodemailer transporter without touching live SMTP.
 */
function setTransporterForTest(transporter) {
  customTransporter = transporter || null;
  cachedTransporter = null;
}

async function verifyConnection() {
  const transporter = getTransporter();
  await transporter.verify();
  const { user, from } = getSmtpConfig();
  return {
    ok: true,
    user,
    from,
    aliasNote:
      from !== user
        ? `Ensure ${from} is configured as an authorized 'Send mail as' alias for ${user} in Gmail.`
        : undefined,
  };
}

function getLogoAttachment() {
  if (!fs.existsSync(LOGO_PATH)) return null;
  return {
    filename: "dameospos-logo.png",
    path: LOGO_PATH,
    cid: LOGO_CID,
  };
}

function wrapLayout({ title, preheader, bodyHtml, brandName = "DameosPOS", includeLogo = true }) {
  const logoImg = includeLogo
    ? `<img src="cid:${LOGO_CID}" alt="${escapeHtml(brandName)}" width="48" height="48" style="display:block;border-radius:8px;object-fit:contain;" />`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader || title)}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:12px;border:1px solid #e4e4e7;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;border-bottom:1px solid #f4f4f5;display:flex;align-items:center;gap:12px;">
              ${logoImg}
              <span style="font-size:20px;font-weight:700;letter-spacing:-0.02em;color:#18181b;margin-left:${includeLogo ? "12px" : "0"};">${escapeHtml(brandName)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background:#fafafa;border-top:1px solid #f4f4f5;font-size:12px;color:#71717a;">
              This is an automated message from ${escapeHtml(brandName)}. Please do not reply to this email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const templates = {
  otp({ code, expiresMinutes = 5, recipientName, brandName = "DameosPOS" }) {
    const safeCode = escapeHtml(code);
    const greeting = recipientName ? `Hi ${escapeHtml(recipientName)},` : "Hello,";
    const subject = `${brandName} Verification Code: ${code}`;
    const text = `${greeting}\n\nYour ${brandName} verification code is: ${code}\nThis code expires in ${expiresMinutes} minutes.\n\nIf you did not request this code, you can safely ignore this email.`;
    const html = wrapLayout({
      title: subject,
      preheader: `Your verification code is ${code}`,
      brandName,
      bodyHtml: `
        <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;">Verification Code</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">${greeting}</p>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">Use the verification code below to complete your request. It expires in <strong>${escapeHtml(expiresMinutes)} minutes</strong>.</p>
        <div style="margin:20px 0;padding:16px;background:#f4f4f5;border-radius:8px;text-align:center;font-size:28px;font-weight:700;letter-spacing:6px;color:#18181b;">${safeCode}</div>
        <p style="margin:0;font-size:13px;color:#71717a;">If you did not request this code, you can safely ignore this email.</p>
      `,
    });
    return { subject, text, html, embedLogo: true };
  },

  passwordReset({ code, expiresMinutes = 5, recipientName, brandName = "DameosPOS" }) {
    const safeCode = escapeHtml(code);
    const greeting = recipientName ? `Hi ${escapeHtml(recipientName)},` : "Hello,";
    const subject = `${brandName} Password Reset Code`;
    const text = `${greeting}\n\nWe received a request to reset your ${brandName} password.\nYour password reset code is: ${code}\nThis code expires in ${expiresMinutes} minutes.\n\nIf you did not request a password reset, please ignore this email.`;
    const html = wrapLayout({
      title: subject,
      preheader: `Your ${brandName} password reset code is ${code}`,
      brandName,
      bodyHtml: `
        <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;">Reset Your Password</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">${greeting}</p>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">We received a request to reset your <strong>${escapeHtml(brandName)}</strong> password. Enter the code below to continue. This code expires in <strong>${escapeHtml(expiresMinutes)} minutes</strong>.</p>
        <div style="margin:20px 0;padding:16px;background:#f4f4f5;border-radius:8px;text-align:center;font-size:28px;font-weight:700;letter-spacing:6px;color:#18181b;">${safeCode}</div>
        <p style="margin:0;font-size:13px;color:#71717a;">If you did not request a password reset, no changes have been made to your account.</p>
      `,
    });
    return { subject, text, html, embedLogo: true };
  },

  notification({ title, message, recipientName, brandName = "DameosPOS" }) {
    const greeting = recipientName ? `Hi ${escapeHtml(recipientName)},` : "Hello,";
    const subject = `${brandName}: ${title}`;
    const text = `${greeting}\n\n${title}\n\n${message}`;
    const html = wrapLayout({
      title: subject,
      preheader: title,
      brandName,
      bodyHtml: `
        <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;">${escapeHtml(title)}</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">${greeting}</p>
        <p style="margin:0;font-size:15px;line-height:1.6;color:#3f3f46;">${escapeHtml(message)}</p>
      `,
    });
    return { subject, text, html, embedLogo: true };
  },

  invoice({ invoiceNumber, amount, currency = "PKR", dueDate, items = [], recipientName, brandName = "DameosPOS" }) {
    const greeting = recipientName ? `Hi ${escapeHtml(recipientName)},` : "Hello,";
    const subject = `${brandName} Invoice #${invoiceNumber}`;
    const rows = items
      .map(
        (item) =>
          `<tr><td style="padding:8px 0;border-bottom:1px solid #f4f4f5;">${escapeHtml(item.name)}</td><td style="padding:8px 0;border-bottom:1px solid #f4f4f5;text-align:right;">${escapeHtml(item.qty ?? 1)}</td><td style="padding:8px 0;border-bottom:1px solid #f4f4f5;text-align:right;">${escapeHtml(currency)} ${escapeHtml(item.total)}</td></tr>`,
      )
      .join("");
    const text = `${greeting}\n\nInvoice #${invoiceNumber}\nTotal: ${currency} ${amount}${dueDate ? `\nDue Date: ${dueDate}` : ""}`;
    const html = wrapLayout({
      title: subject,
      preheader: `Invoice #${invoiceNumber} — ${currency} ${amount}`,
      brandName,
      bodyHtml: `
        <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;">Invoice #${escapeHtml(invoiceNumber)}</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">${greeting}</p>
        ${items.length ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0;font-size:14px;">${rows}</table>` : ""}
        <p style="margin:16px 0 4px;font-size:16px;font-weight:600;">Total: ${escapeHtml(currency)} ${escapeHtml(amount)}</p>
        ${dueDate ? `<p style="margin:0;font-size:13px;color:#71717a;">Due Date: ${escapeHtml(dueDate)}</p>` : ""}
      `,
    });
    return { subject, text, html, embedLogo: true };
  },

  receipt({ orderNumber, amount, currency = "PKR", paidAt, items = [], recipientName, brandName = "DameosPOS" }) {
    const greeting = recipientName ? `Hi ${escapeHtml(recipientName)},` : "Hello,";
    const subject = `${brandName} Receipt #${orderNumber}`;
    const rows = items
      .map(
        (item) =>
          `<tr><td style="padding:8px 0;border-bottom:1px solid #f4f4f5;">${escapeHtml(item.name)}</td><td style="padding:8px 0;border-bottom:1px solid #f4f4f5;text-align:right;">${escapeHtml(item.qty ?? 1)}</td><td style="padding:8px 0;border-bottom:1px solid #f4f4f5;text-align:right;">${escapeHtml(currency)} ${escapeHtml(item.total)}</td></tr>`,
      )
      .join("");
    const text = `${greeting}\n\nThank you for your payment.\nReceipt #${orderNumber}\nPaid: ${currency} ${amount}${paidAt ? `\nDate: ${paidAt}` : ""}`;
    const html = wrapLayout({
      title: subject,
      preheader: `Receipt #${orderNumber} — ${currency} ${amount}`,
      brandName,
      bodyHtml: `
        <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;">Payment Receipt #${escapeHtml(orderNumber)}</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">${greeting} Thank you for your payment.</p>
        ${items.length ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0;font-size:14px;">${rows}</table>` : ""}
        <p style="margin:16px 0 4px;font-size:16px;font-weight:600;">Amount Paid: ${escapeHtml(currency)} ${escapeHtml(amount)}</p>
        ${paidAt ? `<p style="margin:0;font-size:13px;color:#71717a;">Date: ${escapeHtml(paidAt)}</p>` : ""}
      `,
    });
    return { subject, text, html, embedLogo: true };
  },
};

async function sendEmail({ to, subject, text, html, cc, bcc, attachments = [], embedLogo = false }) {
  if (!to) throw new Error("Recipient (to) is required");
  if (!subject) throw new Error("Subject is required");

  const { from, fromName } = getSmtpConfig();
  const transporter = getTransporter();
  const finalAttachments = Array.isArray(attachments) ? [...attachments] : [];

  if (embedLogo) {
    const logo = getLogoAttachment();
    if (logo) finalAttachments.push(logo);
  }

  const info = await transporter.sendMail({
    from: `"${fromName.replace(/"/g, "")}" <${from}>`,
    to,
    cc,
    bcc,
    subject,
    text,
    html,
    attachments: finalAttachments.length ? finalAttachments : undefined,
  });

  return { messageId: info.messageId, accepted: info.accepted, rejected: info.rejected };
}

async function sendTemplateEmail({ to, template, data = {}, cc, bcc, attachments = [] }) {
  if (!Object.hasOwn(templates, template)) {
    throw Object.assign(new Error(`Unknown email template: ${template}`), {
      status: 400,
      publicMessage: "Unknown email template",
    });
  }
  const builder = templates[template];
  const built = builder(data);
  return sendEmail({
    to,
    cc,
    bcc,
    attachments,
    subject: built.subject,
    text: built.text,
    html: built.html,
    embedLogo: built.embedLogo,
  });
}

module.exports = {
  getSmtpConfig,
  isEmailConfigured,
  verifyConnection,
  sendEmail,
  sendTemplateEmail,
  templates,
  setTransporterForTest,
  escapeHtml,
};
