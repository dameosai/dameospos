"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { printTicket } from "./thermal.mjs";

export default function ThermalPrintButton({ order, kind, children }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function print() {
    setBusy(true);
    setFailed(false);
    try {
      await printTicket({ ...order, orderTime: order?.orderTime || new Date().toLocaleString() }, kind, setStatus);
    } catch (error) {
      setFailed(true);
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex-1 text-center">
      <button type="button" disabled={busy} onClick={print}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl text-xs font-semibold border border-[#254d38] text-[#254d38] dark:border-emerald-400 dark:text-emerald-300 cursor-pointer disabled:opacity-60">
        <Printer className="w-4 h-4" />{busy ? "Printing…" : children}
      </button>
      {status && <p role="status" className={`mt-1 text-xs ${failed ? "text-red-500" : "text-gray-600 dark:text-gray-300"}`}>{status}</p>}
    </div>
  );
}
