"use client";

import { useState, useSyncExternalStore } from "react";
import { Bluetooth, Printer } from "lucide-react";
import ThermalPrintButton from "./pos/ThermalPrintButton";
import {
  connectPrinter, disconnectPrinter, getPrinterStatus, name, subscribePrinter,
} from "./pos/thermal.mjs";

export default function PrinterSettings({ terminal }) {
  const status = useSyncExternalStore(subscribePrinter, getPrinterStatus, () => "Disconnected");
  const [error, setError] = useState("");
  const connected = status === "Connected";
  const busy = status === "Connecting" || status === "Printing";
  async function toggle() {
    setError("");
    try {
      if (connected) disconnectPrinter();
      else await connectPrinter();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="space-y-5 text-gray-900 dark:text-white">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] p-4">
        <Printer className="size-6 text-[#254d38] dark:text-emerald-300" />
        <div className="flex-1">
          <h2 className="font-bold text-sm">{terminal} thermal printer</h2>
          <p className="text-sm">{name}</p>
        </div>
        <span role="status" className="text-xs font-semibold">{status}</span>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        Turn on Bluetooth and disconnect iPrint Utility. Select {name} in Chrome or Edge.
        This connection is for this tab. Disconnect before moving the printer to another terminal.
      </p>
      <div className="flex flex-col sm:flex-row items-start gap-3 max-w-lg">
        <button type="button" disabled={busy} onClick={toggle}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-semibold bg-[#254d38] text-white rounded-xl px-5 py-2.5 disabled:opacity-60">
          <Bluetooth className="size-4" />
          {connected ? "Disconnect" : busy ? status + "…" : "Connect Printer"}
        </button>
        {(connected || status === "Printing") && (
          <ThermalPrintButton kind="test">Test Print</ThermalPrintButton>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </section>
  );
}
