const validModes = ["bluetooth", "normal"];
const validWidths = [58, 80];

export function defaultPrinterSettings(terminal = "POS") {
  return {
    terminal,
    mode: "bluetooth", // "bluetooth" | "normal"
    modelId: "sc03h-9da9",
    paperWidthMm: 58,
    isDefault: true,
  };
}

function keyFor(terminal = "POS") {
  const safe = String(terminal).toLowerCase().replace(/[^a-z0-9_-]/g, "") || "pos";
  return `dameospos.printer.${safe}.config`;
}

export function sanitizeSettings(input, terminal = "POS") {
  const base = defaultPrinterSettings(terminal);
  if (!input || typeof input !== "object") return base;
  const mode = validModes.includes(input.mode) ? input.mode : base.mode;
  const paperWidthMm = validWidths.includes(Number(input.paperWidthMm))
    ? Number(input.paperWidthMm)
    : mode === "normal"
      ? 80
      : 58;
  return {
    terminal,
    mode,
    modelId:
      typeof input.modelId === "string" && input.modelId
        ? input.modelId
        : mode === "normal"
          ? "system-normal"
          : "sc03h-9da9",
    paperWidthMm,
    isDefault: input.isDefault !== false,
  };
}

export function loadPrinterSettings(terminal = "POS") {
  try {
    const raw = globalThis.localStorage?.getItem(keyFor(terminal));
    if (!raw) return defaultPrinterSettings(terminal);
    return sanitizeSettings(JSON.parse(raw), terminal);
  } catch {
    return defaultPrinterSettings(terminal);
  }
}

export function savePrinterSettings(terminal = "POS", settings = {}) {
  const clean = sanitizeSettings(settings, terminal);
  try {
    globalThis.localStorage?.setItem(keyFor(terminal), JSON.stringify(clean));
    globalThis.window?.dispatchEvent?.(
      new CustomEvent("dameospos:printer-updated", { detail: clean }),
    );
  } catch {
    // Storage may be unavailable on restricted terminals.
  }
  return clean;
}
