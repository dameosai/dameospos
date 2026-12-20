export const ERROR_CODES = {
  UNSUPPORTED: "UNSUPPORTED",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  CONNECTION_LOST: "CONNECTION_LOST",
  TIMEOUT: "TIMEOUT",
  BUSY: "BUSY",
  DELIVERY_UNCERTAIN: "DELIVERY_UNCERTAIN",
  INVALID_TARGET: "INVALID_TARGET",
  NOT_CONNECTED: "NOT_CONNECTED",
  INVALID_INPUT: "INVALID_INPUT",
};

export class PrinterError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.name = "PrinterError";
    this.code = ERROR_CODES[code] ? code : ERROR_CODES.UNSUPPORTED;
    if (cause) this.cause = cause;
  }
}

export function normalizePrinterError(err, fallbackMessage = "Printer operation failed.") {
  if (err instanceof PrinterError) return err;
  const msg = String(err?.message || fallbackMessage);
  if (/timeout/i.test(msg)) return new PrinterError(ERROR_CODES.TIMEOUT, msg, err);
  if (/in progress|busy/i.test(msg)) return new PrinterError(ERROR_CODES.BUSY, msg, err);
  if (/partial print|uncertain/i.test(msg)) return new PrinterError(ERROR_CODES.DELIVERY_UNCERTAIN, msg, err);
  if (/permission|denied|not allowed|no printer selected/i.test(msg))
    return new PrinterError(ERROR_CODES.PERMISSION_DENIED, msg, err);
  if (/disconnect|offline|closed/i.test(msg))
    return new PrinterError(ERROR_CODES.CONNECTION_LOST, msg, err);
  return new PrinterError(ERROR_CODES.UNSUPPORTED, msg, err);
}

export const PRINTER_STATUS = {
  DISCONNECTED: "Disconnected",
  CONNECTING: "Connecting",
  CONNECTED: "Connected",
  PRINTING: "Printing",
  ERROR: "Error",
};

export const JOB_STATUS = {
  QUEUED: "queued",
  SENDING: "sending",
  TRANSMITTED: "transmitted", // Bytes sent; physical paper output is NOT guaranteed unless confirmed.
  UNCERTAIN: "uncertain", // Interrupted mid-write; requires manual reprint confirmation.
  FAILED: "failed",
  CONFIRMED: "confirmed",
};
