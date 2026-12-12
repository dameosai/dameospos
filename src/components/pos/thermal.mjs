// SC03h iPrint raster protocol, 384 dots per line.
const name = "SC03h-9DA9";
const serviceId = 0xae30;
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
    for (let y = 0; y < 36; y++) {
      const row = new Uint8Array(48);
      for (let x = 0; x < 384; x++)
        if (pixels[(384 * y + x) * 4] < 160) row[x >> 3] |= 128 >> (x % 8);
      rows.push(row);
    }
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
  yield packet(0xa3, [0]);
  yield packet(0xa4, [0x33]);
  yield packet(0xaf, [0x70, 0x44]);
  yield packet(0xbe, [0]);
  yield packet(0xbd, [0x23]);
  for (const row of rows) yield packet(0xa2, row);
  for (let i = 0; i < 50; i++) yield packet(0xbd, [0x23]);
}

export async function transmit(rows, write, sleep = wait) {
  let chunk = [], burst = 0;
  const large = rows.length * 56 + 496 > 20000;
  async function flush() {
    await write(Uint8Array.from(chunk));
    chunk = [];
    await sleep(large ? 25 : 10);
  }
  for (const cmd of commands(rows)) {
    if (chunk.length + cmd.length > 180) await flush();
    if (large && burst + cmd.length > 4096) {
      if (chunk.length) await flush();
      await sleep(600);
      burst = 0;
    }
    chunk.push(...cmd);
    burst += cmd.length;
  }
  if (chunk.length) await flush();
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

let device, busy = false;
export async function printTicket(order, kind, status) {
  if (busy) throw new Error("Another print is in progress.");
  if (!globalThis.isSecureContext || !navigator.bluetooth)
    throw new Error("Open the HTTPS site in Chrome on Android or Chrome/Edge on Windows with Bluetooth enabled.");
  busy = true;
  let started = false;
  try {
    const lines = linesFor(order, kind);
    if (!device) {
      status("Select " + name);
      try {
        device = await navigator.bluetooth.requestDevice({
          filters: [{ name }], optionalServices: [serviceId],
        });
      } catch {
        throw new Error("No printer selected. Turn on " + name + ", close iPrint and allow Bluetooth.");
      }
    }
    status("Connecting to " + name + "…");
    const rows = raster(lines);
    const server = device.gatt.connected ? device.gatt : await timed(device.gatt.connect());
    const service = await timed(server.getPrimaryService(serviceId));
    const chars = await timed(service.getCharacteristics());
    for (const c of chars)
      if (c.properties.notify || c.properties.indicate) await timed(c.startNotifications());
    const output = chars.find(c => c.uuid.startsWith("0000ae01-"));
    if (!output || !(output.properties.writeWithoutResponse || output.properties.write))
      throw new Error("SC03h write characteristic unavailable");
    status("Sending… Keep this tab open.");
    started = true;
    await transmit(rows, bytes => timed(output.properties.writeWithoutResponse
      ? output.writeValueWithoutResponse(bytes) : output.writeValueWithResponse(bytes)));
    status("Sent to " + name + ". Check the paper.");
  } catch (error) {
    if (!device) throw error;
    device.gatt?.disconnect();
    device = undefined;
    throw new Error(started ? "Transfer interrupted. Check for a partial print before retrying."
      : "Cannot connect or prepare ticket. Check SC03h power, compatibility and Bluetooth, then retry.");
  } finally {
    busy = false;
  }
}
