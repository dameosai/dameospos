"use client";
import { submit } from "../client";

import { useState } from "react";
import PolicyLayout from "./PolicyLayout";

export default function PrivacyRequestForm() {
  const [requestType, setRequestType] = useState("deletion");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    if (!(await submit("privacy", { requestType, name, email, details })))
      return;
    setSubmitted(true);
  };

  return (
    <PolicyLayout
      badge="Privacy Rights"
      title="Data Deletion / Privacy Request"
      subtitle="Submit a request to access, export, correct, or permanently delete your personal data from DameosPOS."
      lastUpdated="December 11, 2026"
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">Submit a Request</h2>
        <p className="text-gray-600">
          We process verified privacy requests within 14 business days. You can
          use the form below or email{" "}
          <a
            href="mailto:support@dameosai.com?subject=Privacy%20%2F%20Data%20Deletion%20Request"
            className="text-orange-600 font-medium hover:underline"
          >
            support@dameosai.com
          </a>{" "}
          directly.
        </p>
      </section>

      {submitted ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-2">
          <h3 className="text-base font-bold text-emerald-900">
            Request Recorded
          </h3>
          <p className="text-sm text-emerald-800">
            Thank you, <strong>{name}</strong>. Your{" "}
            <strong>
              {requestType === "deletion" ? "Data Deletion" : "Data Access"}
            </strong>{" "}
            request for <strong>{email}</strong> has been logged. Our privacy
            team will follow up via email to verify ownership and complete your
            request.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName("");
              setEmail("");
              setDetails("");
            }}
            className="mt-2 inline-block text-xs font-semibold text-emerald-700 hover:underline"
          >
            Submit another request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="requestType"
              className="block text-sm font-semibold text-gray-800 mb-1.5"
            >
              Request Type
            </label>
            <select
              id="requestType"
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:border-orange-500"
            >
              <option value="deletion">
                Data Deletion (Erase my personal data)
              </option>
              <option value="access">
                Data Access / Export (Copy of my data)
              </option>
              <option value="correction">
                Data Correction (Update inaccurate info)
              </option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-semibold text-gray-800 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-800 mb-1.5"
              >
                Account Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@restaurant.com"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="details"
              className="block text-sm font-semibold text-gray-800 mb-1.5"
            >
              Additional Details (Optional)
            </label>
            <textarea
              id="details"
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Include your restaurant/outlet name or specific records you want accessed or deleted."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition-colors"
          >
            Submit Privacy Request
          </button>
        </form>
      )}
    </PolicyLayout>
  );
}
