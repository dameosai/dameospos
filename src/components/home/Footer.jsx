"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#111315] text-gray-300 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-10 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center">
              <svg viewBox="0 0 32 32" className="w-5 h-5 fill-current" aria-hidden="true">
                <path
                  d="M12.5 4C9.5 4 7 7.5 7 12c0 3.5 1.5 6 3.8 7.3l-1.8 4.2C8.6 24.3 9.4 25 10.3 25c.3 0 .7-.1.9-.3l4.3-3.6c.5.1 1 .2 1.5.2 6 0 10-5 10-10.5C27 6.5 20.5 4 12.5 4z"
                  opacity="0.95"
                />
                <path
                  d="M19.5 28c3 0 5.5-3.5 5.5-8 0-3.5-1.5-6-3.8-7.3l1.8-4.2c.4-.8-.4-1.5-1.3-1.5-.3 0-.7.1-.9.3l-4.3 3.6c-.5-.1-1-.2-1.5-.2-6 0-10 5-10 10.5C5 25.5 11.5 28 19.5 28z"
                  opacity="0.65"
                />
              </svg>
            </div>
            <span className="font-bold text-lg text-white">
              Dameos<span className="text-orange-500">POS</span>
            </span>
          </Link>

          <a
            href="mailto:support@dameosai.com"
            className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
          >
            support@dameosai.com
          </a>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Operations made simple, service made smarter — unifying POS ordering, kitchen
              coordination, and dining analytics.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Navigation</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#top" className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#workflow" className="hover:text-white transition-colors">
                  Workflow
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">About Us</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Get Started
                </a>
              </li>
              <li>
                <a href="mailto:hello@dameosai.com" className="hover:text-white transition-colors">
                  Contact Sales
                </a>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-white transition-colors">
                  Customer Login
                </Link>
              </li>
              <li>
                <a
                  href="https://dameosai.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  DameosAI
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Subscribe Newsletter
            </h3>
            <p className="text-xs text-gray-400">
              Stay updated with the latest product releases and dining ops tips.
            </p>
            <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Email address"
                aria-label="Email address"
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="p-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white transition-colors shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            {subscribed && (
              <p className="text-xs text-emerald-400">
                Thanks for subscribing to DameosPOS updates.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            Copyright © 2026 DameosPOS
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400">Powered by <a
              href="https://dameosai.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              DameosAI
            </a></span>
          </div>
        </div>
      </div>
    </footer>
  );
}
