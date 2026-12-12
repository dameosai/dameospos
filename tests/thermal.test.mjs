import test from "node:test";
import { getDarkness, setDarkness } from "../src/components/pos/thermal.mjs";
import assert from "node:assert/strict";
import { connectPrinter, disconnectPrinter, getPrinterStatus, packet, packRow, printTicket, transmit } from "../src/components/pos/thermal.mjs";

test("darkness changes both the SC03h command and the antialiased edge cutoff", async () => {
  const pixels = new Uint8Array(384 * 4).fill(255);
  pixels[0] = 0;
  pixels[4] = 178;
  pixels[8] = 202;
  for (const [level, code, bits] of [["Medium", 0x33, 1], ["High", 0x34, 3], ["Highest", 0x35, 7]]) {
    assert.equal(packRow(pixels, 0, level)[0], bits);
    const frames = [];
    await transmit([], frame => frames.push(frame), () => {}, level);
    assert.deepEqual(frames[1], packet(0xa4, [code]));
  }
  assert.equal(packRow(pixels)[0], 3);
});

test("only valid printer preferences persist and invalid values default to High", t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  let saved = "invalid";
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: () => saved, setItem: (_, value) => { saved = value; },
  }});
  t.after(() => old ? Object.defineProperty(globalThis, "localStorage", old) : delete globalThis.localStorage);
  assert.equal(getDarkness(), "High");
  setDarkness("Highest");
  setDarkness("unrecognized");
  assert.equal(saved, "Highest");
  assert.equal(getDarkness(), "Highest");
});

test("SC03h uses the low bit for the leftmost dot", () => {
  const pixels = new Uint8Array(384 * 4).fill(255);
  pixels[0] = pixels[7 * 4] = pixels[8 * 4] = 0;
  assert.deepEqual([...packRow(pixels).slice(0, 2)], [129, 1]);
});

test("only the selected receipt can be captured and the click freezes its contents", async () => {
  const { snapshotReceipt } = await import("../src/components/pos/receiptImage.mjs");
  const preview = {
    dataset: { receipt: "kitchen" }, textContent: "Tea",
    cloneNode(deep) { assert.equal(deep, true); return { textContent: this.textContent }; },
  };
  assert.throws(() => snapshotReceipt(preview, "customer"), /unavailable/);
  assert.throws(() => snapshotReceipt(null, "kitchen"), /unavailable/);
  const snapshot = snapshotReceipt(preview, "kitchen");
  preview.textContent = "Coffee";
  assert.equal(snapshot.textContent, "Tea");
  preview.dataset.receipt = "customer";
  assert.equal(snapshotReceipt(preview, "customer").textContent, "Coffee");
});

test("long job sends one command per write, padded raster rows and two feeds", async () => {
  assert.deepEqual([...packet(0xa4,[0x33])],[81,120,164,0,1,0,51,153,255]);
  const commands = [], delays = [];
  await transmit(Array(500).fill(new Uint8Array(48)), chunk => {
    assert.equal(chunk[0],81);
    commands.push(chunk[2]);
    const size = chunk[4] + 8;
    assert.equal(chunk[size - 1],255);
    assert.equal(chunk.length, size + (chunk[2] === 0xa2 ? 2 : 0));
    if (chunk[2] === 0xa2) assert.deepEqual([...chunk.slice(-2)], [0,0]);
  }, ms => delays.push(ms));
  assert.equal(commands.filter(c => c === 162).length,500);
  assert.equal(delays.length,1005);
  assert.deepEqual(commands.slice(0,5),[0xa8,0xa4,0xbe,0xa2,0xbd]);
  assert.equal(commands.filter(c => c === 0xbd).length,500);
  assert.deepEqual(commands.slice(-2),[0xa1,0xa1]);
});

test("chooser restricted to named device, duplicate blocked, interrupted job never retried", async t => {
  let writes = 0, connections = 0, disconnected = false;
  const output = {uuid:"0000ae01-test", properties:{writeWithoutResponse:true},
    writeValueWithoutResponse:async () => { writes++; throw Error("offline"); }};
  const gatt = {connected:true, disconnect(){disconnected=true;},
    getPrimaryService: async id => {
      assert.equal(id,0xae30);
      connections++;
      return {getCharacteristic:async characteristic => {
        assert.equal(characteristic,0xae01);
        return output;
      }};
    }};
  const ctx = {measureText:()=>({width:10}), fillRect(){}, fillText(){},
    getImageData:()=>({data:new Uint8Array(384*36*4)})};
  for (const [key,value] of Object.entries({
    isSecureContext:true,
    navigator:{bluetooth:{requestDevice:async options=>{
      assert.deepEqual(options.filters,[{name:"SC03h-9DA9"}]);
      assert.deepEqual(options.optionalServices,[0xae30]);
      return {gatt};
    }}},
    document:{createElement:()=>({getContext:()=>ctx})}
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>old ? Object.defineProperty(globalThis,key,old) : delete globalThis[key]);
  }
  const print = () => printTicket({}, "test", () => {});
  await connectPrinter();
  assert.equal(getPrinterStatus(),"Connected");
  disconnectPrinter();
  assert.ok(disconnected);
  assert.equal(getPrinterStatus(),"Disconnected");
  disconnected = false;
  await connectPrinter();
  const first = print();
  await assert.rejects(print(),/in progress/);
  await assert.rejects(first,/partial print/);
  assert.equal(connections,2);
  assert.equal(writes,1);
  assert.ok(disconnected);
});
