import { getProfileById, PRINTER_PROFILES } from "./profiles.mjs";
import { ERROR_CODES, normalizePrinterError, PrinterError } from "./types.mjs";
import { encodeEscPosTextLines } from "../protocols/escpos.mjs";
import { buildTestPrintLines, extractReceiptTextLines } from "./textReceipt.mjs";

let usbDevice = null;
let usbEndpointNumber = null;
let usbInterfaceNumber = null;

export function discoverProfiles(mode = "all") {
  if (mode === "bluetooth") {
    return PRINTER_PROFILES.filter(
      (p) => p.transports.includes("ble") || p.transports.includes("classic-bt"),
    );
  }
  if (mode === "normal") {
    return PRINTER_PROFILES.filter(
      (p) =>
        p.transports.includes("usb-spooler") ||
        p.transports.includes("lan") ||
        p.transports.includes("serial") ||
        p.protocol === "browser-print",
    );
  }
  return PRINTER_PROFILES;
}

export function getCapabilities(modelId) {
  return getProfileById(modelId).capabilities;
}

export function getConnectedNormalPrinterName() {
  if (!usbDevice?.opened) return null;
  return usbDevice.productName || usbDevice.manufacturerName || "USB Thermal Printer";
}

export async function disconnectNormalPrinter() {
  const prev = usbDevice;
  usbDevice = null;
  usbEndpointNumber = null;
  usbInterfaceNumber = null;
  if (prev?.opened) {
    try {
      await prev.close();
    } catch {
      // Ignore close errors on disconnected hardware.
    }
  }
}

async function openAndClaimUsbDevice(selected) {
  await selected.open();
  if (selected.configuration === null && selected.configurations?.length > 0) {
    await selected.selectConfiguration(selected.configurations[0].configurationValue);
  }

  // Prefer USB printer class (0x07), else first OUT endpoint.
  const interfaces = selected.configuration?.interfaces || [];
  let chosenIface = null;
  let chosenEp = null;
  for (const iface of interfaces) {
    const alt = iface.alternates?.[0];
    if (!alt) continue;
    const outEp = alt.endpoints?.find((ep) => ep.direction === "out");
    if (outEp && (alt.interfaceClass === 7 || !chosenEp)) {
      chosenIface = iface.interfaceNumber;
      chosenEp = outEp.endpointNumber;
      if (alt.interfaceClass === 7) break;
    }
  }

  if (chosenIface === null || chosenEp === null) {
    await selected.close();
    throw new PrinterError(
      ERROR_CODES.UNSUPPORTED,
      "Selected USB device does not expose a printable output endpoint.",
    );
  }

  await selected.claimInterface(chosenIface);
  usbDevice = selected;
  usbInterfaceNumber = chosenIface;
  usbEndpointNumber = chosenEp;

  const deviceName =
    selected.productName || selected.manufacturerName || "USB Thermal Printer";
  return {
    connected: true,
    name: deviceName,
    transport: "web-usb",
    message: `Connected and verified ${deviceName}.`,
  };
}

/**
 * Automatically reconnects a previously authorized USB printer (zero clicks on reload).
 * Returns null silently if none is granted or plugged in.
 */
export async function autoConnectNormalPrinter() {
  if (!globalThis.isSecureContext || !globalThis.navigator?.usb?.getDevices) {
    return null;
  }
  if (usbDevice?.opened && usbEndpointNumber !== null) {
    return {
      connected: true,
      name: getConnectedNormalPrinterName(),
      transport: "web-usb",
      message: `Connected to ${getConnectedNormalPrinterName()}.`,
    };
  }
  try {
    const granted = await navigator.usb.getDevices();
    for (const dev of granted) {
      const hasPrinterClass = dev.configuration?.interfaces?.some(
        (iface) => iface.alternates?.[0]?.interfaceClass === 7,
      );
      if (!hasPrinterClass && granted.length > 1) continue;
      try {
        return await openAndClaimUsbDevice(dev);
      } catch {
        // Skip devices that are unplugged or held by another driver.
      }
    }
  } catch {
    // Ignore permission/environment failures during silent auto-connect.
  }
  return null;
}

/**
 * Opens the browser WebUSB chooser and genuinely verifies the USB printer
 * connection (matching how Web Bluetooth verifies SC03h-9DA9).
 */
export async function connectNormalPrinter() {
  if (!globalThis.isSecureContext || !globalThis.navigator?.usb) {
    throw new PrinterError(
      ERROR_CODES.UNSUPPORTED,
      "USB printer verification requires HTTPS or localhost in Chrome or Edge.",
    );
  }

  await disconnectNormalPrinter();

  let selected;
  try {
    selected = await navigator.usb.requestDevice({ filters: [] });
  } catch {
    throw new PrinterError(
      ERROR_CODES.PERMISSION_DENIED,
      "No printer selected. Plug in your USB printer and allow access.",
    );
  }

  try {
    return await openAndClaimUsbDevice(selected);
  } catch (err) {
    await disconnectNormalPrinter();
    if (err instanceof PrinterError) throw err;
    throw new PrinterError(
      ERROR_CODES.CONNECTION_LOST,
      "Could not open the USB printer. Check cable/driver (Windows may require WinUSB) and try again.",
      err,
    );
  }
}

export function buildEscPosTestBytes(
  modelId = "generic-escpos-80",
  paperWidthMm,
  { printerName, darkness } = {},
) {
  const profile = getProfileById(modelId);
  const caps = profile.capabilities;
  const width = paperWidthMm === 80 || paperWidthMm === 58 ? paperWidthMm : profile.paperWidthMm;
  const lines = buildTestPrintLines({
    printerName: printerName || getConnectedNormalPrinterName() || profile.name,
    darkness: darkness || "Default",
    paperWidthMm: width,
  });
  return encodeEscPosTextLines(lines, caps, { cut: caps.cutter });
}

export async function printNormalReceipt(element, settings = {}) {
  try {
    if (!usbDevice?.opened || usbEndpointNumber === null) {
      throw new PrinterError(
        ERROR_CODES.NOT_CONNECTED,
        "No USB printer is connected. Click Connect first.",
      );
    }
    const profile = getProfileById(settings?.modelId || "generic-escpos-80");
    const lines = extractReceiptTextLines(element);
    if (!lines.length) {
      throw new PrinterError(ERROR_CODES.INVALID_JOB, "Receipt text is empty.");
    }
    const bytes = encodeEscPosTextLines(lines, profile.capabilities, {
      cut: profile.capabilities.cutter,
    });
    const result = await usbDevice.transferOut(usbEndpointNumber, bytes);
    if (result?.status !== "ok") {
      throw new PrinterError(ERROR_CODES.DELIVERY_UNCERTAIN, "Printer did not confirm receipt of bytes.");
    }
    return { status: "transmitted", mode: "web-usb", bytesSent: result.bytesWritten };
  } catch (err) {
    throw normalizePrinterError(err);
  }
}

export async function printNormalTest({ settings }) {
  try {
    if (!usbDevice?.opened || usbEndpointNumber === null) {
      throw new PrinterError(
        ERROR_CODES.NOT_CONNECTED,
        "No USB printer is connected. Click Connect first.",
      );
    }
    const bytes = buildEscPosTestBytes(
      settings?.modelId || "generic-escpos-80",
      Number(settings?.paperWidthMm),
      {
        printerName: getConnectedNormalPrinterName(),
        darkness: settings?.darkness || "Default",
      },
    );
    const result = await usbDevice.transferOut(usbEndpointNumber, bytes);
    if (result?.status !== "ok") {
      throw new PrinterError(ERROR_CODES.DELIVERY_UNCERTAIN, "Printer did not confirm receipt of bytes.");
    }
    return { status: "transmitted", mode: "web-usb", bytesSent: result.bytesWritten };
  } catch (err) {
    throw normalizePrinterError(err);
  }
}
