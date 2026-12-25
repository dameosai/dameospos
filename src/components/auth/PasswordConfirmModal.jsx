"use client";

import { useState } from "react";
import { Lock, X } from "lucide-react";

export default function PasswordConfirmModal({
  open,
  title = "Confirm Password",
  message = "Enter your current password to continue.",
  onConfirm,
  onCancel,
}) {
  const [password, setPassword] = useState("");

  if (!open) return null;

  const handleClose = () => {
    setPassword("");
    onCancel?.();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password) return;
    const value = password;
    setPassword("");
    onConfirm?.(value);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1a221d] border border-gray-200 dark:border-[#2c3b32] shadow-xl p-5 space-y-4 text-gray-900 dark:text-white"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-[#254d38] dark:text-emerald-400 shrink-0" />
            <h3 className="font-bold text-sm">{title}</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="text-xs text-gray-600 dark:text-gray-300">{message}</p>

        <input
          type="password"
          autoFocus
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Current password"
          className="w-full rounded-xl border border-gray-300 dark:border-[#2c3b32] bg-[#fbfbfa] dark:bg-[#121814] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#254d38]/40"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-gray-300 dark:border-[#2c3b32] px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!password}
            className="rounded-xl bg-[#254d38] text-white px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            Confirm
          </button>
        </div>
      </form>
    </div>
  );
}
