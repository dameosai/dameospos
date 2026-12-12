import test from "node:test";
import assert from "node:assert/strict";
import { linesFor, packet, printTicket, transmit } from "../src/components/pos/thermal.mjs";

test("KOT keeps kitchen instructions and omits prices and customer details", () => {
  const order = {customerName:"Private", total:100, tax:0, subtotal:100, items:[
    {qty:2,name:"Tea",price:50,allergies:["milk"],extras:[{name:"mint"}],notes:"hot"}
  ]};
  const kitchen = linesFor(order,"kitchen");
  assert.ok(kitchen.includes("2 x Tea"));
  assert.ok(kitchen.includes("! ALLERGY: milk"));
  assert.ok(kitchen.includes("+ mint"));
  assert.ok(kitchen.includes("Note: hot"));
  assert.doesNotMatch(kitchen.join(" "), /Rs\.|Private/);
  assert.ok(linesFor(order,"customer").includes("Total Rs. 100"));
});

test("long job sends complete frames, pauses and feeds", async () => {
  assert.deepEqual([...packet(0xa4,[0x33])],[81,120,164,0,1,0,51,153,255]);
  const commands = [], delays = [];
  await transmit(Array(500).fill(new Uint8Array(48)), chunk => {
    assert.ok(chunk.length <= 180);
    for (let i=0; i<chunk.length;) {
      assert.equal(chunk[i],81);
      commands.push(chunk[i+2]);
      i += chunk[i+4]+8;
      assert.equal(chunk[i-1],255);
    }
  }, ms => delays.push(ms));
  assert.equal(commands.filter(c => c === 162).length,500);
  assert.ok(delays.includes(600));
  assert.deepEqual(commands.slice(-50),Array(50).fill(189));
});

test("chooser restricted to named device, duplicate blocked, interrupted job never retried", async t => {
  let writes = 0, notifications = 0, disconnected = false;
  const output = {uuid:"0000ae01-test", properties:{writeWithoutResponse:true},
    writeValueWithoutResponse:async () => { writes++; throw Error("offline"); }};
  const notify = {uuid:"0000ae02-test", properties:{notify:true}, startNotifications:async () => { notifications++; }};
  const gatt = {connected:true, disconnect(){disconnected=true;},
    getPrimaryService: async id => {
      assert.equal(id,0xae30);
      return {getCharacteristics:async () => [notify, output]};
    }};
  const ctx = {measureText:()=>({width:10}), fillRect(){}, fillText(){},
    getImageData:()=>({data:new Uint8Array(384*36*4)})};
  for (const [key,value] of Object.entries({
    isSecureContext:true,
    navigator:{bluetooth:{requestDevice:async options=>{
      assert.deepEqual(options.filters,[{name:"SC03h-9DA9"}]);
      return {gatt};
    }}},
    document:{createElement:()=>({getContext:()=>ctx})}
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>old ? Object.defineProperty(globalThis,key,old) : delete globalThis[key]);
  }
  const print = () => printTicket({}, "test", () => {});
  const first = print();
  await assert.rejects(print(),/in progress/);
  await assert.rejects(first,/partial print/);
  assert.equal(notifications,1);
  assert.equal(writes,1);
  assert.ok(disconnected);
});
