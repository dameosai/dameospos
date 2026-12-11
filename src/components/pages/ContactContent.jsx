"use client";

import { useState } from "react";

export default function ContactContent() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold uppercase tracking-wider">
          Contact Us
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
          Get in Touch with DameosPOS
        </h1>
        <p className="text-base text-gray-600 leading-relaxed">
          Have questions about plans, onboarding, or custom POS deployments? Send us a message or
          email{" "}
          <a
            href="mailto:support@dameosai.com"
            className="text-orange-600 font-semibold hover:underline"
          >
            support@dameosai.com
          </a>
          .
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-10">
        {sent ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-2">
            <h2 className="text-base font-bold text-emerald-900">Message Received</h2>
            <p className="text-sm text-emerald-800">
              Thank you, <strong>{name}</strong>. We have received your inquiry and will respond to{" "}
              <strong>{email}</strong> shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setName("");
                setEmail("");
                setMessage("");
              }}
              className="mt-2 inline-block text-xs font-semibold text-emerald-700 hover:underline"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contactName" className="block text-sm font-semibold text-gray-800 mb-1.5">
                  Full Name
                </label>
                <input
                  id="contactName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label htmlFor="contactEmail" className="block text-sm font-semibold text-gray-800 mb-1.5">
                  Email Address
                </label>
                <input
                  id="contactEmail"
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
              <label htmlFor="contactMessage" className="block text-sm font-semibold text-gray-800 mb-1.5">
                Message
              </label>
              <textarea
                id="contactMessage"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your cafe, restaurant, or store requirements..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition-colors"
            >
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
