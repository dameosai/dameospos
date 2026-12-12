// SC03h iPrint raster protocol, 384 dots per line.
export const name = "SC03h-9DA9";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export function packet(command, data) {
  let crc = 0;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = ((crc << 1) ^ (crc & 128 ? 7 : 0)) & 255;
  }
  return Uint8Array.of(0x51, 0x78, command, 0, data.length, 0, ...data, crc, 255);
}

export function linesFor(order, kind) {
  if (kind === "test") return ["DameosPOS", name, "TEST 0123456789", "----------------------"];
  const customer = kind === "customer";
  const lines = [customer ? "DameosPOS" : "KITCHEN KOT",
    order.orderId ? "Order #" + order.orderId : "OPEN CART - UNPAID",
    order.receiptNumber, order.tableNumber, order.orderTime, "----------------------"];
  const money = value => "Rs. " + Math.round(value).toLocaleString("en-US");
  for (const item of order.items) {
    const qty = item.quantity ?? item.qty;
    lines.push(qty + " x " + item.name);
    if (customer) lines.push(money(qty * item.price));
    if (item.allergies?.length) lines.push("! ALLERGY: " + item.allergies.join(", "));
    if (item.extras?.length) lines.push("+ " + item.extras.map(e => e.name ?? e).join(", "));
    if (item.notes) lines.push("Note: " + item.notes);
  }
  lines.push("----------------------");
  if (customer) {
    lines.push("Subtotal " + money(order.subtotal), "Tax " + money(order.tax));
    if (order.discount) lines.push("Discount -" + money(order.discount));
    lines.push("Total " + money(order.total), order.paymentMethod?.toUpperCase());
    if (order.cashTendered) lines.push("Cash " + money(order.cashTendered), "Change " + money(order.changeDue));
  }
  return lines.filter(Boolean);
}

export function packRow(pixels, offset = 0) {
  const row = new Uint8Array(48);
  for (let x = 0; x < 384; x++)
    if (pixels[offset + x * 4] < 160) row[x >> 3] |= 1 << (x % 8);
  return row;
}

export function raster(lines) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 36;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.textBaseline = "middle";
  const rows = [];
  function draw(text) {
    if (rows.length >= 12000) throw new Error("Receipt too long. Split the order before printing.");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 384, 36);
    ctx.fillStyle = "black";
    ctx.fillText(text, 6, 18);
    const pixels = ctx.getImageData(0, 0, 384, 36).data;
    for (let y = 0; y < 36; y++) rows.push(packRow(pixels, 384 * y * 4));
  }
  lines.forEach((text, index) => {
    ctx.font = index ? "bold 23px Arial" : "bold 29px Arial";
    let line = "";
    for (const word of String(text).split(/\s+/)) {
      if (line && ctx.measureText(line + " " + word).width > 372) {
        draw(line);
        line = "";
      }
      if (line) line += " ";
      for (const letter of word) {
        if (ctx.measureText(line + letter).width > 372) {
          draw(line);
          line = "";
        }
        line += letter;
      }
    }
    draw(line);
  });
  return rows;
}

function* commands(rows) {
  // iPrint Utility image mode, medium quality and SC03h default speed.
  yield packet(0xa8, [0]);
  yield packet(0xa4, [0x33]);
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

export async function transmit(rows, write, sleep = wait) {
  // Preserve BLE write boundaries. Combining commands can silently drop a job.
  for (const cmd of commands(rows)) {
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

export function printTicket(order, kind, status) {
  return exclusive(async () => {
    const lines = linesFor(order, kind);
    status("Connecting to " + name + "…");
    const writer = await openPrinter();
    const rows = raster(lines);
    update("Printing");
    status("Sending… Keep this tab open.");
    try {
      await transmit(rows, bytes => timed(writer.writeValueWithoutResponse(bytes)));
      if (!device?.gatt.connected) throw new Error();
      update("Connected");
      status("Sent to " + name + ". Check the paper.");
    } catch {
      clearDevice();
      throw new Error("Transfer interrupted. Check for a partial print before retrying.");
    }
  });
}
