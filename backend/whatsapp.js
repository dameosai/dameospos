const { createHmac, timingSafeEqual } = require("node:crypto");

function getWhatsAppConfig() {
  return {
    apiVersion: process.env.WHATSAPP_API_VERSION || "",
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "",
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || "",
    appSecret: process.env.WHATSAPP_APP_SECRET || "",
    templateName: process.env.WHATSAPP_TEMPLATE_NAME || "password_recovery",
    templateLanguage: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en_US",
    supportContact: process.env.WHATSAPP_SUPPORT_CONTACT || "support@dameosai.com",
    otpExpiryMinutes: Number(process.env.WHATSAPP_OTP_EXPIRY_MINUTES || 10),
    otpLength: Number(process.env.WHATSAPP_OTP_LENGTH || 4),
    otpMaxAttempts: Number(process.env.WHATSAPP_OTP_MAX_ATTEMPTS || 5),
    otpResendCooldown: Number(process.env.WHATSAPP_OTP_RESEND_COOLDOWN || 60),
  };
}

function isWhatsAppConfigured() {
  const { apiVersion, accessToken, phoneNumberId } = getWhatsAppConfig();
  return Boolean(apiVersion && accessToken && phoneNumberId);
}

/**
 * Normalizes a phone number into Meta Cloud API format (digits only, E.164 without '+').
 */
function normalizePhoneNumber(phone, countryCode = "") {
  const raw = `${countryCode || ""}${phone || ""}`.trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    throw Object.assign(new Error("Invalid phone number"), {
      status: 400,
      publicMessage: "Invalid phone number format",
    });
  }
  return digits;
}

function buildOtpTemplatePayload({ to, code, templateName, language }) {
  const cfg = getWhatsAppConfig();
  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "template",
    template: {
      name: templateName || cfg.templateName,
      language: {
        code: language || cfg.templateLanguage,
      },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: String(code) },
            { type: "text", text: String(cfg.supportContact) },
          ],
        },
        {
          type: "button",
          sub_type: "url",
          index: "0",
          parameters: [{ type: "text", text: String(code) }],
        },
      ],
    },
  };
}

async function sendWhatsAppOtp({ to, countryCode = "", code, templateName, language }) {
  const cfg = getWhatsAppConfig();
  if (!isWhatsAppConfigured()) {
    throw Object.assign(new Error("WhatsApp API not configured"), {
      status: 503,
      publicMessage: "WhatsApp delivery is not configured. Contact an administrator.",
    });
  }

  const normalizedTo = normalizePhoneNumber(to, countryCode);
  const payload = buildOtpTemplatePayload({
    to: normalizedTo,
    code,
    templateName,
    language,
  });

  const url = `https://graph.facebook.com/${encodeURIComponent(cfg.apiVersion)}/${encodeURIComponent(cfg.phoneNumberId)}/messages`;
  const response = await fetch(url, {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    redirect: "error",
    headers: {
      Authorization: `Bearer ${cfg.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data?.messages?.[0]?.id) {
    console.error("[WhatsApp] Meta API delivery failed:", {
      status: response.status,
      code: data?.error?.code,
      subcode: data?.error?.error_subcode,
      message: data?.error?.message,
      details: data?.error?.error_data?.details,
    });
    throw Object.assign(new Error("Meta WhatsApp API delivery failed"), {
      status: 503,
      publicMessage: "WhatsApp delivery failed. Please try again later.",
    });
  }

  return {
    messageId: data.messages[0].id,
    to: normalizedTo,
  };
}

function verifyWebhookSignature(rawBody, signatureHeader) {
  const { appSecret } = getWhatsAppConfig();
  if (!appSecret || !signatureHeader || typeof signatureHeader !== "string") {
    return false;
  }
  if (!signatureHeader.startsWith("sha256=")) {
    return false;
  }
  const expected = createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex");
  const received = signatureHeader.slice(7);
  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(received, "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, receivedBuf);
}

function handleWebhookEvent(body) {
  const statuses = [];
  const entries = Array.isArray(body?.entry) ? body.entry : [];
  for (const entry of entries) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      const value = change?.value;
      if (Array.isArray(value?.statuses)) {
        for (const s of value.statuses) {
          statuses.push({
            id: s.id,
            status: s.status,
            timestamp: s.timestamp,
            errors: s.errors || undefined,
          });
        }
      }
    }
  }
  return { statuses };
}

module.exports = {
  getWhatsAppConfig,
  isWhatsAppConfigured,
  normalizePhoneNumber,
  buildOtpTemplatePayload,
  sendWhatsAppOtp,
  verifyWebhookSignature,
  handleWebhookEvent,
};
