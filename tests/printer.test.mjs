import test from "node:test";
import assert from "node:assert/strict";
import { PRINTER_PROFILES, getProfileById } from "../src/components/printer/core/profiles.mjs";
import { encodeEscPosReceipt, escposCut, escposOpenDrawer, escposRasterImage } from "../src/components/printer/protocols/escpos.mjs";
import { encodeZplLabel, encodeEplLabel, encodeTsplLabel, encodeCpclLabel } from "../src/components/printer/protocols/labels.mjs";
import { PrintQueue } from "../src/components/printer/core/queue.mjs";
import { ERROR_CODES, JOB_STATUS, normalizePrinterError, PrinterError } from "../src/components/printer/core/types.mjs";
import { sanitizeSettings, loadPrinterSettings, savePrinterSettings } from "../src/components/printer/core/settings.mjs";

test("candidate catalog includes SC03h, mini, commercial, Star, label, and SUNMI models with explicit evidence", () => {
  assert.ok(PRINTER_PROFILES.length >= 60);
  const sc03h = getProfileById("sc03h-9da9");
  assert.equal(sc03h.protocol, "iprint-raster");
  assert.equal(sc03h.ble.serviceUuid, 0xae30);
  assert.equal(sc03h.ble.writeCharacteristicUuid, 0xae01);
  for (const p of PRINTER_PROFILES) {
    assert.ok(["hardware-tested", "documented", "mocked", "unverified"].includes(p.evidence));
  }
  assert.equal(getProfileById("zebra-zd220").capabilities.isLabel, true);
  assert.equal(getProfileById("sunmi-v2").webSupport, "unsupported");
});

test("ESC/POS encoder gates cutter and drawer on capabilities and outputs raster header", () => {
  const withNoExtras = encodeEscPosReceipt({ title: "Test", lines: ["Item 1"], cut: true, openDrawer: true }, { cutter: false, drawer: false, qr: false });
  assert.equal(withNoExtras[0], 0x1b);
  assert.equal(withNoExtras[1], 0x40);
  assert.equal(withNoExtras.includes(0x56), false); // No GS V cut

  const withExtras = encodeEscPosReceipt({ title: "Test", total: "150", cut: true, openDrawer: true, qr: "ORDER-1" }, { cutter: true, drawer: true, qr: true });
  const cutBytes = escposCut(true);
  const drawerBytes = escposOpenDrawer(0);
  assert.ok(Buffer.from(withExtras).includes(Buffer.from(cutBytes)));
  assert.ok(Buffer.from(withExtras).includes(Buffer.from(drawerBytes)));

  const raster = escposRasterImage([new Uint8Array(48)], 48);
  assert.deepEqual([...raster.slice(0, 8)], [0x1d, 0x76, 0x30, 0, 48, 0, 1, 0]);
});

test("label encoders produce valid ZPL, EPL, TSPL, and CPCL commands", () => {
  assert.match(new TextDecoder().decode(encodeZplLabel({ text: "SKU-1", barcode: "12345" })), /^\^XA[\s\S]*\^XZ\s*$/);
  assert.match(new TextDecoder().decode(encodeEplLabel({ text: "SKU-1", barcode: "12345" })), /^N\n[\s\S]*P1\s*$/);
  assert.match(new TextDecoder().decode(encodeTsplLabel({ text: "SKU-1" })), /^SIZE 58 mm, 40 mm[\s\S]*PRINT 1,1\s*$/);
  assert.match(new TextDecoder().decode(encodeCpclLabel({ text: "SKU-1" })), /^! 0 200 200 200 1[\s\S]*PRINT\s*$/);
});

test("PrintQueue assigns unique IDs, serializes jobs, and never auto-retries uncertain delivery", async () => {
  const queue = new PrintQueue({ timeoutMs: 200, maxRetries: 2 });
  let attempts = 0;
  const first = await queue.enqueue(async () => "ok");
  assert.equal(first.status, JOB_STATUS.TRANSMITTED);
  assert.ok(first.jobId);

  await assert.rejects(
    queue.enqueue(async () => {
      attempts++;
      throw new PrinterError(ERROR_CODES.DELIVERY_UNCERTAIN, "partial print interrupted");
    }),
    /partial print/,
  );
  assert.equal(attempts, 1);
  assert.equal(queue.jobs[1].status, JOB_STATUS.UNCERTAIN);

  const err = normalizePrinterError(new Error("Bluetooth timeout"));
  assert.equal(err.code, ERROR_CODES.TIMEOUT);
});

test("per-terminal printer settings isolate POS and Kitchen and validate inputs", (t) => {
  const store = new Map();
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    },
  });
  t.after(() => (old ? Object.defineProperty(globalThis, "localStorage", old) : delete globalThis.localStorage));

  savePrinterSettings("POS", { mode: "bluetooth", paperWidthMm: 58 });
  savePrinterSettings("Kitchen", { mode: "normal", paperWidthMm: 80 });
  assert.equal(loadPrinterSettings("POS").mode, "bluetooth");
  assert.equal(loadPrinterSettings("Kitchen").mode, "normal");
  assert.equal(loadPrinterSettings("Kitchen").paperWidthMm, 80);

  const bad = sanitizeSettings({ mode: "hacked", paperWidthMm: 999 }, "POS");
  assert.equal(bad.mode, "bluetooth");
  assert.equal(bad.paperWidthMm, 58);
});
