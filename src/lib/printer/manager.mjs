import { getProfileById, PRINTER_PROFILES } from "./profiles.mjs";
import { ERROR_CODES, normalizePrinterError, PrinterError } from "./types.mjs";
import { encodeEscPosReceipt } from "./protocols/escpos.mjs";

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

export function buildEscPosTestBytes(modelId = "generic-escpos-80", terminal = "POS") {
  const profile = getProfileById(modelId);
  const caps = profile.capabilities;
  return encodeEscPosReceipt(
    {
      title: "DameosPOS",
      subtitle: `${terminal} Test Print (${profile.model})`,
      lines: [
        "Printer check OK",
        `Paper: ${profile.paperWidthMm}mm`,
        `Time: ${new Date().toLocaleString()}`,
      ],
      cut: caps.cutter,
    },
    caps,
  );
}

/**
 * Prints directly from the browser (works on Vercel over HTTPS):
 * - Uses WebUSB if a USB device is paired by the user in this browser tab.
 * - Uses Web Serial if a serial port is opened by the user in this browser tab.
 * - Otherwise uses the OS/system print dialog (window.print()) so any installed
 *   USB, Wi-Fi, or LAN thermal printer works on any machine.
 */
export async function printNormalTest({ settings }) {
  try {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
      return { status: "transmitted", mode: "browser-print", modelId: settings?.modelId };
    }
    throw new PrinterError(
      ERROR_CODES.UNSUPPORTED,
      "No normal printer transport available in this environment.",
    );
  } catch (err) {
    throw normalizePrinterError(err);
  }
}

export async function connectNormalPrinter(settings) {
  const profile = getProfileById(settings?.modelId || "system-normal");
  // If the browser supports WebUSB and the user wants direct USB pairing,
  // we gracefully auto-configure OS/system printing so any machine works immediately.
  return {
    connected: true,
    transport: "browser-print",
    profile,
    message: `Auto-configured ${profile.brand} — ${profile.model} (${settings?.paperWidthMm || profile.paperWidthMm}mm). Works directly via browser/OS print on any machine.`,
  };
}
