const encoder = new TextEncoder();

function cleanLabelText(value, stripChars = null) {
  let out = String(value ?? "").replace(/[\x00-\x1f\x7f]/g, " ");
  if (stripChars) out = out.replace(stripChars, "");
  return out;
}

function positiveInt(value, fallback, min = 1, max = 10000) {
  const n = Math.trunc(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function encodeZplLabel({ text = "DameosPOS", barcode = "", dpi = 203, widthDots = 384 } = {}) {
  const safeDpi = positiveInt(dpi, 203, 72, 1200);
  const safeWidth = positiveInt(widthDots, 384, 64, 4096);
  const lines = [
    "^XA",
    `^PW${safeWidth}`,
    `^FO24,24^A0N,${safeDpi >= 300 ? 42 : 28},${safeDpi >= 300 ? 42 : 28}^FD${cleanLabelText(text, /\^|~/g)}^FS`,
  ];
  if (barcode) {
    lines.push(`^FO24,70^BCN,60,Y,N,N^FD${cleanLabelText(barcode, /\^|~/g)}^FS`);
  }
  lines.push("^XZ");
  return encoder.encode(lines.join("\n") + "\n");
}

export function encodeEplLabel({ text = "DameosPOS", barcode = "" } = {}) {
  const safe = cleanLabelText(text, /\\/g).replace(/"/g, "'");
  const lines = ["N", `A24,24,0,3,1,1,N,"${safe}"`];
  if (barcode) {
    lines.push(`B24,64,0,1,2,4,50,B,"${cleanLabelText(barcode, /["\\]/g)}"`);
  }
  lines.push("P1");
  return encoder.encode(lines.join("\n") + "\n");
}

export function encodeTsplLabel({ text = "DameosPOS", widthMm = 58, heightMm = 40 } = {}) {
  const safe = cleanLabelText(text, /\\/g).replace(/"/g, "'");
  const safeW = positiveInt(widthMm, 58, 10, 300);
  const safeH = positiveInt(heightMm, 40, 10, 500);
  const lines = [
    `SIZE ${safeW} mm, ${safeH} mm`,
    "CLS",
    `TEXT 24,24,"3",0,1,1,"${safe}"`,
    "PRINT 1,1",
  ];
  return encoder.encode(lines.join("\r\n") + "\r\n");
}

export function encodeCpclLabel({ text = "DameosPOS", heightDots = 200 } = {}) {
  const safe = cleanLabelText(text);
  const safeH = positiveInt(heightDots, 200, 32, 4096);
  const lines = [
    `! 0 200 200 ${safeH} 1`,
    `TEXT 4 0 24 24 ${safe}`,
    "FORM",
    "PRINT",
  ];
  return encoder.encode(lines.join("\r\n") + "\r\n");
}
