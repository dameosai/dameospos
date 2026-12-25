"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Bluetooth, Printer, CheckCircle2 } from "lucide-react";
import ThermalPrintButton from "../pos/ThermalPrintButton";
import {
  connectPrinter,
  disconnectPrinter,
  getPrinterStatus,
  name,
  subscribePrinter,
  darknessOptions,
  defaultDarkness,
  getDarkness,
  setDarkness,
  subscribeDarkness,
} from "../pos/thermal.mjs";
import {
  loadPrinterSettings,
  savePrinterSettings,
} from "./core/settings.mjs";
import {
  autoConnectNormalPrinter,
  connectNormalPrinter,
  disconnectNormalPrinter,
  printNormalTest,
} from "./core/manager.mjs";

export default function PrinterSettings({ terminal = "POS" }) {
  const btStatus = useSyncExternalStore(
    subscribePrinter,
    getPrinterStatus,
    () => "Disconnected",
  );
  const darkness = useSyncExternalStore(
    subscribeDarkness,
    getDarkness,
    () => defaultDarkness,
  );

  const [config, setConfig] = useState(() => loadPrinterSettings(terminal));
  const [normalStatus, setNormalStatus] = useState("Disconnected");
  const [normalPrinterName, setNormalPrinterName] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setConfig(loadPrinterSettings(terminal));
  }, [terminal]);

  useEffect(() => {
    let active = true;
    autoConnectNormalPrinter().then((result) => {
      if (active && result?.connected) {
        setNormalPrinterName(result.name);
        setNormalStatus("Connected");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const isBluetooth = config.mode === "bluetooth";
  const btConnected = btStatus === "Connected";
  const btBusy = btStatus === "Connecting" || btStatus === "Printing";
  const normalConnected = normalStatus === "Connected";
  const normalBusy = normalStatus === "Connecting" || normalStatus === "Printing";
  const connected = isBluetooth ? btConnected : normalConnected;
  const busy = isBluetooth ? btBusy : normalBusy;
  const displayStatus = isBluetooth ? btStatus : normalStatus;

  const connectedPrinterName = btConnected
    ? name
    : normalConnected && normalPrinterName
      ? normalPrinterName
      : "No printer connected";

  const updateConfig = (patch) => {
    const next = savePrinterSettings(terminal, { ...config, ...patch });
    setConfig(next);
    return next;
  };

  const handleModeChange = (nextMode) => {
    setError("");
    setNotice("");
    const nextModel = nextMode === "bluetooth" ? "sc03h-9da9" : "system-normal";
    const nextWidth = nextMode === "bluetooth" ? 58 : 80;
    updateConfig({ mode: nextMode, modelId: nextModel, paperWidthMm: nextWidth });
  };

  async function handleConnectToggle() {
    setError("");
    setNotice("");

    if (isBluetooth) {
      try {
        if (btConnected) {
          disconnectPrinter();
          setNotice("Bluetooth printer disconnected.");
        } else {
          await connectPrinter();
          updateConfig({ mode: "bluetooth", modelId: "sc03h-9da9" });
          setNotice(`Connected to ${name}.`);
        }
      } catch (err) {
        setError(err.message);
      }
      return;
    }

    if (normalConnected) {
      await disconnectNormalPrinter();
      setNormalPrinterName("");
      setNormalStatus("Disconnected");
      setNotice("Normal printer disconnected.");
      return;
    }

    setNormalStatus("Connecting");
    try {
      const result = await connectNormalPrinter();
      setNormalPrinterName(result.name);
      setNormalStatus("Connected");
      setNotice(result.message);
    } catch (err) {
      setNormalPrinterName("");
      setNormalStatus("Disconnected");
      setError(err.message || "Could not verify printer connection.");
    }
  }

  async function handleNormalTestPrint() {
    setError("");
    setNotice("");
    setNormalStatus("Printing");
    try {
      await printNormalTest({ settings: { ...config, darkness: "Default" } });
      setNormalStatus("Connected");
      setNotice(`Test text sent to ${normalPrinterName || "USB thermal printer"}. Check the paper.`);
    } catch (err) {
      setNormalStatus("Connected");
      setError(err.message || "Test print failed.");
    }
  }

  return (
    <section className="space-y-5 text-gray-900 dark:text-white">
      {/* Status Banner showing which printer is actually connected */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] p-4">
        <Printer className="size-6 text-[#254d38] dark:text-emerald-300" />
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-sm">{terminal} thermal printer</h2>
          <p className="text-sm truncate font-medium">{connectedPrinterName}</p>
        </div>
        <span
          role="status"
          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            connected
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "bg-gray-200/70 text-gray-700 dark:bg-[#24322a] dark:text-gray-300"
          }`}
        >
          {displayStatus}
        </span>
      </div>

      {/* Two Radio Buttons: Bluetooth vs Normal Printer (model dropdown temporarily hidden) */}
      <fieldset disabled={busy} className="space-y-2.5">
        <legend className="font-bold text-sm">Select Printer Connection</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label
            className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition ${
              isBluetooth
                ? "border-[#254d38] dark:border-emerald-500 bg-[#f0f7f3] dark:bg-[#192b21]"
                : "border-gray-200 dark:border-[#2c3b32] bg-[#fbfbfa] dark:bg-[#1e2722]"
            }`}
          >
            <input
              type="radio"
              name={`printer-mode-${terminal}`}
              value="bluetooth"
              checked={isBluetooth}
              onChange={() => handleModeChange("bluetooth")}
              className="accent-[#254d38]"
            />
            <Bluetooth className="size-4 text-[#254d38] dark:text-emerald-400 shrink-0" />
            <div>
              <span className="block text-xs font-bold">Bluetooth Printer</span>
              <span className="block text-[11px] text-gray-500 dark:text-gray-400">
                {name}
              </span>
            </div>
          </label>

          <label
            className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition ${
              !isBluetooth
                ? "border-[#254d38] dark:border-emerald-500 bg-[#f0f7f3] dark:bg-[#192b21]"
                : "border-gray-200 dark:border-[#2c3b32] bg-[#fbfbfa] dark:bg-[#1e2722]"
            }`}
          >
            <input
              type="radio"
              name={`printer-mode-${terminal}`}
              value="normal"
              checked={!isBluetooth}
              onChange={() => handleModeChange("normal")}
              className="accent-[#254d38]"
            />
            <Printer className="size-4 text-[#254d38] dark:text-emerald-400 shrink-0" />
            <div>
              <span className="block text-xs font-bold">Normal Printer</span>
              <span className="block text-[11px] text-gray-500 dark:text-gray-400">
                USB, Wi-Fi, LAN, or system printer
              </span>
            </div>
          </label>
        </div>
      </fieldset>

      {/* Paper Width Selection */}
      <fieldset disabled={busy} className="space-y-2">
        <legend className="font-bold text-sm">Paper Size</legend>
        <div className="flex flex-wrap gap-2">
          {[58, 80].map((width) => (
            <button
              key={width}
              type="button"
              aria-pressed={config.paperWidthMm === width}
              onClick={() => updateConfig({ paperWidthMm: width })}
              className="rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2 text-xs font-semibold aria-pressed:bg-[#254d38] aria-pressed:text-white disabled:opacity-60 cursor-pointer"
            >
              {width} mm
            </button>
          ))}
        </div>
      </fieldset>

      {/* Bluetooth Darkness Control */}
      {isBluetooth && (
        <fieldset disabled={busy} className="space-y-2">
          <legend className="font-bold text-sm">Print darkness</legend>
          <div className="flex flex-wrap gap-2">
            {darknessOptions.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={darkness === level}
                onClick={() => setDarkness(level)}
                className="rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2 text-xs font-semibold aria-pressed:bg-[#254d38] aria-pressed:text-white disabled:opacity-60 cursor-pointer"
              >
                {level}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300">
            Applies to Kitchen and Customer slips in this browser. Try Highest for faint text or Medium if letters blur together.
          </p>
        </fieldset>
      )}

      {/* Connect & Test Actions */}
      <div className="flex flex-col sm:flex-row items-start gap-3 max-w-lg">
        <button
          type="button"
          disabled={busy}
          onClick={handleConnectToggle}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-semibold bg-[#254d38] text-white rounded-xl px-5 py-2.5 disabled:opacity-60 cursor-pointer"
        >
          {isBluetooth ? <Bluetooth className="size-4" /> : <Printer className="size-4" />}
          {connected ? "Disconnect" : busy ? displayStatus + "…" : "Connect"}
        </button>

        {isBluetooth && (btConnected || btStatus === "Printing") && (
          <ThermalPrintButton kind="test" terminal={terminal}>Test Print</ThermalPrintButton>
        )}
        {!isBluetooth && normalConnected && (
          <button
            type="button"
            disabled={normalBusy}
            onClick={handleNormalTestPrint}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-semibold border border-[#254d38] text-[#254d38] dark:text-emerald-300 dark:border-emerald-500 rounded-xl px-5 py-2.5 disabled:opacity-60 cursor-pointer"
          >
            <Printer className="size-4" />
            {normalBusy ? "Printing…" : "Test Print"}
          </button>
        )}
      </div>

      {notice && (
        <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
