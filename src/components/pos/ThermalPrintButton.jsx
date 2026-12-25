"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, AlertCircle, CheckCircle2, X } from "lucide-react";
import { printTicket } from "./thermal.mjs";

export default function ThermalPrintButton({ receiptRef, kind, terminal, children }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!status || busy) return;
    const timer = setTimeout(() => setStatus(""), failed ? 6000 : 3500);
    return () => clearTimeout(timer);
  }, [status, busy, failed]);

  async function print() {
    setBusy(true);
    setFailed(false);
    setStatus("");
    try {
      await printTicket(receiptRef?.current, kind, setStatus, { terminal });
    } catch (error) {
      setFailed(true);
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="flex-1 text-center">
        <button
          type="button"
          disabled={busy}
          onClick={print}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl text-xs font-semibold border border-[#254d38] text-[#254d38] dark:border-emerald-400 dark:text-emerald-300 cursor-pointer disabled:opacity-60"
        >
          <Printer className="w-4 h-4" />
          {busy ? "Printing…" : children}
        </button>
      </div>

      {status &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role={failed ? "alert" : "status"}
            className={`fixed top-5 left-1/2 -translate-x-1/2 z-[120] max-w-md w-[calc(100%-2rem)] px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs font-medium backdrop-blur-sm ${
              failed
                ? "bg-red-50/95 dark:bg-red-950/95 border-red-200 dark:border-red-800 text-red-700 dark:text-red-200"
                : "bg-white/95 dark:bg-[#161d19]/95 border-emerald-200 dark:border-emerald-800 text-gray-800 dark:text-emerald-200"
            }`}
          >
            {failed ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            )}
            <span className="flex-1 text-left">{status}</span>
            <button
              type="button"
              onClick={() => setStatus("")}
              aria-label="Dismiss notification"
              className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
