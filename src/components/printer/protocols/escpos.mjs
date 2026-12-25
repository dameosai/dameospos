const encoder = new TextEncoder();

export const ESC = 0x1b;
export const GS = 0x1d;

function concat(...arrays) {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

export function escposInit() {
  return Uint8Array.of(ESC, 0x40);
}

export function escposAlign(align = "left") {
  const map = { left: 0, center: 1, right: 2 };
  return Uint8Array.of(ESC, 0x61, map[align] ?? 0);
}

export function escposBold(on = false) {
  return Uint8Array.of(ESC, 0x45, on ? 1 : 0);
}

export function escposText(text = "") {
  const safe = String(text).replace(/[\x00-\x1f\x7f]/g, " ");
  return encoder.encode(safe);
}

export function escposLine(text = "") {
  return concat(escposText(text), Uint8Array.of(0x0a));
}

export function escposFeed(lines = 1) {
  return Uint8Array.of(ESC, 0x64, Math.max(0, Math.min(255, lines)));
}

export function escposCut(partial = true) {
  return Uint8Array.of(GS, 0x56, partial ? 1 : 0);
}

export function escposOpenDrawer(pin = 0) {
  // ESC p m t1 t2
  return Uint8Array.of(ESC, 0x70, pin === 1 ? 1 : 0, 25, 250);
}

export function escposQrCode(data = "", moduleSize = 6) {
  const bytes = encoder.encode(String(data));
  if (bytes.length > 65532) {
    throw new RangeError("QR payload exceeds maximum ESC/POS length (65532 bytes).");
  }
  const len = bytes.length + 3;
  const pL = len & 0xff;
  const pH = (len >> 8) & 0xff;
  return concat(
    Uint8Array.of(GS, 0x28, 0x6b, 4, 0, 49, 65, 50, 0), // Model 2
    Uint8Array.of(GS, 0x28, 0x6b, 3, 0, 49, 67, Math.max(1, Math.min(16, moduleSize))),
    Uint8Array.of(GS, 0x28, 0x6b, 3, 0, 49, 69, 48), // Error correction L
    Uint8Array.of(GS, 0x28, 0x6b, pL, pH, 49, 80, 48),
    bytes,
    Uint8Array.of(GS, 0x28, 0x6b, 3, 0, 49, 81, 48), // Print
  );
}

/**
 * GS v 0 raster bit image (width in bytes, height in dots).
 */
export function escposRasterImage(packedRows, widthBytes = 48) {
  const height = packedRows.length;
  if (!Number.isInteger(widthBytes) || widthBytes < 1 || widthBytes > 65535) {
    throw new RangeError("widthBytes must be an integer between 1 and 65535.");
  }
  if (!Number.isInteger(height) || height > 65535) {
    throw new RangeError("Raster image height exceeds maximum ESC/POS limit (65535 rows).");
  }
  const xL = widthBytes & 0xff;
  const xH = (widthBytes >> 8) & 0xff;
  const yL = height & 0xff;
  const yH = (height >> 8) & 0xff;
  return concat(Uint8Array.of(GS, 0x76, 0x30, 0, xL, xH, yL, yH), ...packedRows);
}

export function encodeEscPosTextLines(lines = [], capabilities = {}, options = {}) {
  const chunks = [escposInit()];
  let currentAlign = null;
  let currentBold = false;
  for (const item of lines) {
    const align = item?.align || "left";
    const bold = Boolean(item?.bold);
    if (align !== currentAlign) {
      chunks.push(escposAlign(align));
      currentAlign = align;
    }
    if (bold !== currentBold) {
      chunks.push(escposBold(bold));
      currentBold = bold;
    }
    chunks.push(escposLine(typeof item === "string" ? item : item?.text || ""));
  }
  if (currentBold) chunks.push(escposBold(false));
  chunks.push(escposFeed(options.feed ?? 3));
  if (capabilities.cutter && options.cut !== false) {
    chunks.push(escposCut(true));
  }
  if (capabilities.drawer && options.openDrawer) {
    chunks.push(escposOpenDrawer(0));
  }
  return concat(...chunks);
}

export function encodeEscPosReceipt(receipt = {}, capabilities = {}) {
  const chunks = [escposInit(), escposAlign("center"), escposBold(true)];
  chunks.push(escposLine(receipt.title || "DameosPOS"));
  chunks.push(escposBold(false));
  if (receipt.subtitle) chunks.push(escposLine(receipt.subtitle));
  chunks.push(escposAlign("left"));
  chunks.push(escposLine("--------------------------------"));
  for (const line of receipt.lines || []) {
    chunks.push(escposLine(line));
  }
  if (receipt.total !== undefined) {
    chunks.push(escposLine("--------------------------------"));
    chunks.push(escposBold(true));
    chunks.push(escposLine(`TOTAL: ${receipt.total}`));
    chunks.push(escposBold(false));
  }
  if (receipt.qr && capabilities.qr !== false) {
    chunks.push(escposAlign("center"), escposQrCode(receipt.qr));
  }
  chunks.push(escposFeed(3));
  if (capabilities.cutter && receipt.cut !== false) {
    chunks.push(escposCut(true));
  }
  if (capabilities.drawer && receipt.openDrawer) {
    chunks.push(escposOpenDrawer(0));
  }
  return concat(...chunks);
}
