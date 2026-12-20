"use client";

import { useState } from "react";
import { request } from "../client";

export default function StaffPasswordSetup() {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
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
      <input
        required
        type="password"
        name="current"
        autoComplete="current-password"
        placeholder="Temporary password"
        className="w-full border rounded-xl p-3"
      />
      <input
        required
        type="password"
        name="password"
        minLength={8}
        maxLength={12}
        autoComplete="new-password"
        placeholder="New password (8 to 12 characters)"
        className="w-full border rounded-xl p-3"
      />
      <button
        disabled={saving}
        className="w-full rounded-xl bg-[#254d38] p-3 text-white"
      >
        Save staff password
      </button>
    </form>
  );
}
