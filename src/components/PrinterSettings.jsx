"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Bluetooth, Printer, CheckCircle2 } from "lucide-react";
import ThermalPrintButton from "./pos/ThermalPrintButton";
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
} from "./pos/thermal.mjs";
import {
  loadPrinterSettings,
  savePrinterSettings,
} from "@/lib/printer/settings.mjs";
import {
  connectNormalPrinter,
  discoverProfiles,
  printNormalTest,
} from "@/lib/printer/manager.mjs";
import { getProfileById } from "@/lib/printer/profiles.mjs";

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
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setConfig(loadPrinterSettings(terminal));
  }, [terminal]);

  const isBluetooth = config.mode === "bluetooth";
  const btConnected = btStatus === "Connected";
  const btBusy = btStatus === "Connecting" || btStatus === "Printing";
  const normalConnected = normalStatus === "Connected";
  const normalBusy = normalStatus === "Connecting" || normalStatus === "Printing";
  const connected = isBluetooth ? btConnected : normalConnected;
  const busy = isBluetooth ? btBusy : normalBusy;
  const displayStatus = isBluetooth ? btStatus : normalStatus;

  const profiles = discoverProfiles(isBluetooth ? "bluetooth" : "normal");
  const activeProfile = getProfileById(config.modelId);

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

  const handleModelChange = (modelId) => {
    setError("");
    setNotice("");
    const profile = getProfileById(modelId);
    updateConfig({
      modelId,
      paperWidthMm: profile.paperWidthMm === 58 ? 58 : 80,
    });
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
          updateConfig({ mode: "bluetooth" });
          setNotice(`Connected and auto-configured ${name}.`);
        }
      } catch (err) {
        setError(err.message);
      }
      return;
    }

    if (normalConnected) {
      setNormalStatus("Disconnected");
      setNotice("Normal printer disconnected.");
      return;
    }

    setNormalStatus("Connecting");
    try {
      const result = await connectNormalPrinter(config);
      setNormalStatus("Connected");
      setNotice(result.message);
    } catch (err) {
      setNormalStatus("Disconnected");
      setError(err.message || "Could not configure normal printer.");
    }
  }

  async function handleNormalTestPrint() {
    setError("");
    setNotice("");
    setNormalStatus("Printing");
    try {
      await printNormalTest({ settings: config });
      setNormalStatus("Connected");
      setNotice("Print dialog opened. Select your thermal printer to complete the test print.");
    } catch (err) {
      setNormalStatus("Connected");
      setError(err.message || "Test print failed.");
    }
  }

  return (
    <section className="space-y-5 text-gray-900 dark:text-white">
      {/* Status Banner */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] p-4">
        <Printer className="size-6 text-[#254d38] dark:text-emerald-300" />
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-sm">{terminal} thermal printer</h2>
          <p className="text-sm truncate">
            {activeProfile.brand} — {activeProfile.model} ({config.paperWidthMm}mm)
          </p>
        </div>
        <span role="status" className="text-xs font-semibold">
          {displayStatus}
        </span>
      </div>

      {/* Two Radio Buttons: Bluetooth vs Normal Printer */}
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
                BLE mini thermal printers (e.g. {name})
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
                USB, Wi-Fi, LAN, or OS system printer
              </span>
            </div>
          </label>
        </div>
      </fieldset>

      {/* Always-Visible Printer Model & Paper Width Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl border border-gray-200 dark:border-[#2c3b32] bg-[#fbfbfa] dark:bg-[#1e2722] text-xs">
        <label className="space-y-1.5">
          <span className="block font-semibold">
            {isBluetooth ? "Bluetooth Printer Model" : "Normal Printer Model"}
          </span>
          <select
            value={config.modelId}
            disabled={busy}
            onChange={(e) => handleModelChange(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-[#2c3b32] bg-white dark:bg-[#161d19] text-gray-900 dark:text-white"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} — {p.model} ({p.paperWidthMm}mm)
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="block font-semibold">Paper Width</span>
          <select
            value={config.paperWidthMm}
            disabled={busy}
            onChange={(e) => updateConfig({ paperWidthMm: Number(e.target.value) })}
            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-[#2c3b32] bg-white dark:bg-[#161d19] text-gray-900 dark:text-white"
          >
            <option value={58}>58 mm (384 dots)</option>
            <option value={80}>80 mm (576 dots)</option>
          </select>
        </label>
      </div>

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
          <ThermalPrintButton kind="test">Test Print</ThermalPrintButton>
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
