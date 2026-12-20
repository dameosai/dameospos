const encoder = new TextEncoder();

export function encodeZplLabel({ text = "DameosPOS", barcode = "", dpi = 203, widthDots = 384 } = {}) {
  const lines = [
    "^XA",
    `^PW${widthDots}`,
    `^FO24,24^A0N,${dpi >= 300 ? 42 : 28},${dpi >= 300 ? 42 : 28}^FD${String(text).replace(/\^|~/g, "")}^FS`,
  ];
  if (barcode) {
    lines.push(`^FO24,70^BCN,60,Y,N,N^FD${String(barcode).replace(/\^|~/g, "")}^FS`);
  }
  lines.push("^XZ");
  return encoder.encode(lines.join("\n") + "\n");
}

export function encodeEplLabel({ text = "DameosPOS", barcode = "" } = {}) {
  const safe = String(text).replace(/"/g, "'");
  const lines = ["N", `A24,24,0,3,1,1,N,"${safe}"`];
  if (barcode) {
    lines.push(`B24,64,0,1,2,4,50,B,"${String(barcode).replace(/"/g, "")}"`);
  }
  lines.push("P1");
  return encoder.encode(lines.join("\n") + "\n");
}

export function encodeTsplLabel({ text = "DameosPOS", widthMm = 58, heightMm = 40 } = {}) {
  const safe = String(text).replace(/"/g, "'");
  const lines = [
    `SIZE ${widthMm} mm, ${heightMm} mm`,
    "CLS",
    `TEXT 24,24,"3",0,1,1,"${safe}"`,
    "PRINT 1,1",
  ];
  return encoder.encode(lines.join("\r\n") + "\r\n");
}

export function encodeCpclLabel({ text = "DameosPOS", heightDots = 200 } = {}) {
  const safe = String(text).replace(/\r|\n/g, " ");
  const lines = [
    `! 0 200 200 ${heightDots} 1`,
    `TEXT 4 0 24 24 ${safe}`,
    "FORM",
    "PRINT",
  ];
  return encoder.encode(lines.join("\r\n") + "\r\n");
}
