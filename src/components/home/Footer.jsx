"use client";
import { submit } from "../client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { Icon } from "@iconify/react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    if (!(await submit("newsletter", { email }))) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-white text-gray-600 border-t border-gray-200 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-10 border-b border-gray-200">
          <Link
            href="/"
            aria-label="DameosPOS home"
            className="flex w-full items-center"
          >
            <Image
              src="/logo/dameosai.png"
              alt="DameosPOS"
              width={140}
              height={36}
              className="h-9 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-3">
            {/* Email */}
            <a
              href="mailto:support@dameosai.com"
              aria-label="Email support"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-orange-500 hover:text-white"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>

            {/* Call */}
            <a
              href="tel:+92"
              aria-label="Call support"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-orange-500 hover:text-white"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </a>

            {/* WhatsApp */}
            <a
              href="https://wa.me/92"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp support"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-orange-500 hover:text-white"
            >
              <Icon
                icon="simple-icons:whatsapp"
                className="h-4 w-4"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-12 border-b border-gray-200">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
              Operations made simple, service made smarter — unifying POS
              ordering, kitchen coordination, and dining analytics.
            </p>
            <div
              className="flex items-center gap-3 pt-2"
              aria-label="Social media"
            >
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-black transition-colors hover:bg-black hover:text-white"
              >
                <Icon
                  icon="simple-icons:facebook"
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-black transition-colors hover:bg-black hover:text-white"
              >
                <Icon
                  icon="simple-icons:instagram"
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-black transition-colors hover:bg-black hover:text-white"
              >
                <Icon
                  icon="simple-icons:youtube"
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-black transition-colors hover:bg-black hover:text-white"
              >
                <Icon
                  icon="simple-icons:tiktok"
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              Products
            </h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>
                <Link
                  href="/cafe-demo/auth/login"
                  className="hover:text-orange-600 transition-colors"
                >
                  POS (Cafe)
                </Link>
              </li>
              <li>
                <Link
                  href="/#pricing"
                  className="hover:text-orange-600 transition-colors"
                >
                  POS (General Store)
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              Useful Links
            </h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>
                <Link
                  href="/policies/privacy"
                  className="hover:text-orange-600 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/terms"
                  className="hover:text-orange-600 transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/cookies"
                  className="hover:text-orange-600 transition-colors"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/privacy-request"
                  className="hover:text-orange-600 transition-colors"
                >
                  Privacy Request
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              Subscribe Newsletter
            </h3>
            <p className="text-xs text-gray-500">
              Stay updated with the latest product releases and dining ops tips.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 pt-1"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Email address"
                aria-label="Email address"
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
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
              <p className="text-xs text-emerald-600">
                Thanks for subscribing to DameosPOS updates.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            Copyright &copy; {new Date().getFullYear()}{" "}
            <Link href="/" className="hover:text-orange-600 transition-colors">
              DameosPOS
            </Link>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link
              href="/policies/privacy"
              className="hover:text-orange-600 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/policies/terms"
              className="hover:text-orange-600 transition-colors"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/policies/cookies"
              className="hover:text-orange-600 transition-colors"
            >
              Cookie Policy
            </Link>
            <Link
              href="/policies/privacy-request"
              className="hover:text-orange-600 transition-colors"
            >
              Data Deletion / Privacy Request
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-500">
              Powered by{" "}
              <a
                href="https://dameosai.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-600 transition-colors"
              >
                DameosAI
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
