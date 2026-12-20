"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { request } from "../client";

export default function StaffPasswordSetup() {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const fields = new FormData(event.currentTarget);
      await request("password", {
        current: fields.get("current"),
        password: fields.get("password"),
      });
      location.replace("/cafe-demo/auth/login");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 text-xs">
      <p>Choose your staff password, then sign in again.</p>
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      <div className="relative">
        <input
          required
          type={showCurrent ? "text" : "password"}
          name="current"
          autoComplete="current-password"
          placeholder="Temporary password"
          className="w-full border rounded-xl p-3 pr-10"
        />
        <button
          type="button"
          onClick={() => setShowCurrent((prev) => !prev)}
          aria-label={showCurrent ? "Hide temporary password" : "Show temporary password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
        >
          {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      <div className="relative">
        <input
          required
          type={showNew ? "text" : "password"}
          name="password"
          minLength={8}
          maxLength={12}
          autoComplete="new-password"
          placeholder="New password (8 to 12 characters)"
          className="w-full border rounded-xl p-3 pr-10"
        />
        <button
          type="button"
          onClick={() => setShowNew((prev) => !prev)}
          aria-label={showNew ? "Hide new password" : "Show new password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
        >
          {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      <button
        disabled={saving}
        className="w-full rounded-xl bg-[#254d38] p-3 text-white cursor-pointer disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save staff password"}
      </button>
    </form>
  );
}
