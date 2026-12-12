import { snapshotReceipt, receiptPixels } from "./receiptImage.mjs";

// SC03h iPrint raster protocol, 384 dots per line.
export const name = "SC03h-9DA9";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const preferenceKey = "dameospos.sc03h.darkness";
// iPrint quality levels plus cutoffs for converting antialiased text to black dots.
const levels = {
  Medium: { command: 0x33, cutoff: 160 },
  High: { command: 0x34, cutoff: 192 },
  Highest: { command: 0x35, cutoff: 210 },
};
export const darknessOptions = Object.keys(levels);
export const defaultDarkness = "High";
let temporaryDarkness;

export function getDarkness() {
  try {
    const saved = temporaryDarkness ?? globalThis.localStorage?.getItem(preferenceKey);
    if (darknessOptions.includes(saved)) return saved;
  } catch {
    // Storage may be disabled on a shared terminal.
  }
  return defaultDarkness;
}

export function setDarkness(value) {
  if (!darknessOptions.includes(value)) return;
  try {
    localStorage.setItem(preferenceKey, value);
    temporaryDarkness = undefined;
  } catch {
    temporaryDarkness = value;
  }
  subscribers.forEach(fn => fn());
}

export function subscribeDarkness(listener) {
  const unsubscribe = subscribePrinter(listener);
  window.addEventListener("storage", listener);
  return () => {
    unsubscribe();
    window.removeEventListener("storage", listener);
  };
}

export function packet(command, data) {
  let crc = 0;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = ((crc << 1) ^ (crc & 128 ? 7 : 0)) & 255;
  }
  return Uint8Array.of(0x51, 0x78, command, 0, data.length, 0, ...data, crc, 255);
}

export function packRow(pixels, offset = 0, darkness = defaultDarkness) {
  const row = new Uint8Array(48);
  const cutoff = levels[darkness].cutoff;
  for (let x = 0; x < 384; x++)
    if (pixels[offset + x * 4] < cutoff) row[x >> 3] |= 1 << (x % 8);
  return row;
}

function testRows(darkness) {
  const lines = ["DameosPOS", name, "Darkness: " + darkness, "2 x Tea    Rs. 150.00"];
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 36;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.textBaseline = "middle";
  const rows = [];
  lines.forEach((text, index) => {
    ctx.font = index === 3 ? "bold 16px monospace" : index ? "bold 23px Arial" : "bold 29px Arial";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 384, 36);
    ctx.fillStyle = "black";
    ctx.fillText(text, 6, 18);
    const pixels = ctx.getImageData(0, 0, 384, 36).data;
    for (let y = 0; y < 36; y++) rows.push(packRow(pixels, 384 * y * 4, darkness));
  });
  return rows;
}

function* commands(rows, darkness) {
  // iPrint Utility image mode and SC03h default speed.
  yield packet(0xa8, [0]);
  yield packet(0xa4, [levels[darkness].command]);
  yield packet(0xbe, [0]);
  const advance = packet(0xbd, [45]);
  for (const row of rows) {
    // iPrint sends 58 bytes per image line, including two trailing zeros.
    yield Uint8Array.of(...packet(0xa2, row), 0, 0);
    yield advance;
  }
  yield packet(0xa1, [48, 0]);
  yield packet(0xa1, [48, 0]);
}

export async function transmit(rows, write, sleep = wait, darkness = defaultDarkness) {
  // Preserve BLE write boundaries. Combining commands can silently drop a job.
  for (const cmd of commands(rows, darkness)) {
    await write(cmd);
    await sleep(1);
  }
}

async function timed(operation) {
  let timer;
  try {
    return await Promise.race([operation, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Bluetooth timeout")), 15000);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

let device, output, busy = false;
const subscribers = new Set();
const disconnected = "Disconnected";
let connection = disconnected;

export function subscribePrinter(listener) {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}
export const getPrinterStatus = () => connection;
function update(value) {
  connection = value;
  subscribers.forEach(fn => fn());
}

function clearDevice() {
  const previous = device;
  device = output = undefined;
  previous?.removeEventListener?.("gattserverdisconnected", clearDevice);
  if (previous?.gatt.connected) previous.gatt.disconnect();
  update(disconnected);
}

export function disconnectPrinter() {
  if (!busy) clearDevice();
}

async function openPrinter() {
  if (device?.gatt.connected && output) return output;
  if (!globalThis.isSecureContext || !navigator.bluetooth)
    throw new Error("Use HTTPS or localhost in Chrome on Android or Chrome/Edge on Windows.");
  clearDevice();
  update("Connecting");
  try {
    device = await navigator.bluetooth.requestDevice({
      filters: [{ name }], optionalServices: [0xae30],
    });
  } catch {
    update(disconnected);
    throw new Error("No printer selected. Turn on " + name + ", disconnect iPrint and allow Bluetooth.");
  }
  try {
    const selected = device;
    selected.addEventListener?.("gattserverdisconnected", clearDevice);
    const server = selected.gatt.connected ? selected.gatt : await timed(selected.gatt.connect());
    // AE3B also accepts writes but did not print. Never fall back to it.
    const service = await timed(server.getPrimaryService(0xae30));
    const writer = await timed(service.getCharacteristic(0xae01));
    if (device !== selected || !server.connected || !writer.properties.writeWithoutResponse)
      throw new Error();
    output = writer;
    update("Connected");
    return writer;
  } catch {
    clearDevice();
    throw new Error("Cannot open the printer. Disconnect iPrint or other devices, then reconnect.");
  }
}

async function exclusive(action) {
  if (busy) throw new Error("Another printer operation is in progress.");
  busy = true;
  try {
    return await action();
  } finally {
    busy = false;
  }
}

export const connectPrinter = () => exclusive(openPrinter);

export function printTicket(element, kind, status) {
  return exclusive(async () => {
    const copy = kind === "test" ? null : snapshotReceipt(element, kind);
    const darkness = getDarkness();
    status("Connecting to " + name + "…");
    const writer = await openPrinter();
    status("Preparing receipt…");
    let rows;
    if (copy) {
      const { data, height } = await receiptPixels(copy);
      rows = Array.from({ length: height }, (_, y) => packRow(data, 384 * y * 4, darkness));
      if (!rows.some(row => row.some(Boolean))) throw new Error("Receipt image is blank. Please retry.");
    } else {
      rows = testRows(darkness);
    }
    update("Printing");
    status("Sending… Keep this tab open.");
    try {
      await transmit(rows, bytes => timed(writer.writeValueWithoutResponse(bytes)), wait, darkness);
      if (!device?.gatt.connected) throw new Error();
      update("Connected");
      status("Sent to " + name + ". Check the paper.");
    } catch {
      clearDevice();
      throw new Error("Transfer interrupted. Check for a partial print before retrying.");
    }
  });
}
