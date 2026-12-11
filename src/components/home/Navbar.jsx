"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#top", active: true },
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "FAQ", href: "#faq" },
  { label: "Pricing", href: "#pricing" },
];

const POLICY_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms & Conditions", href: "/policies/terms" },
  { label: "Cookie Policy", href: "/policies/cookies" },
  { label: "Privacy Request", href: "/policies/privacy-request" },
];

const PAGES_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/pages/about-us" },
  { label: "Contact", href: "/pages/contact" },
  { label: "Blogs", href: "/pages/blogs" },
  { label: "Companies", href: "/pages/companies" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isPoliciesPage = pathname?.startsWith("/policies");
  const isPagesRoute = pathname?.startsWith("/pages");
  const links = isPoliciesPage
    ? POLICY_NAV_LINKS.map((item) => ({
        ...item,
        active: item.href === pathname,
      }))
    : isPagesRoute
      ? PAGES_NAV_LINKS.map((item) => ({
          ...item,
          active:
            item.href === pathname ||
            (item.href === "/pages/blogs" &&
              pathname !== "/pages/about-us" &&
              pathname !== "/pages/contact" &&
              pathname !== "/"),
        }))
      : NAV_LINKS;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#fff8f4]/85 border-b border-orange-100/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Image
            src="/logo/dameosai.png"
            alt="DameosPOS"
            width={140}
            height={36}
            className="h-9 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden md:flex items-center gap-1.5"
          aria-label="Primary Navigation"
        >
          {links.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                item.active
                  ? "bg-gray-900 text-white"
                  : "text-gray-600 hover:text-gray-900 hover:bg-white/80"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Link
            href="/cafe-demo/auth/login"
            className="px-4 py-2 rounded-full text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
          >
            Sign In
          </Link>
          <a
            href="#pricing"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-sm transition-all"
          >
            <span>Get Started</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl text-gray-700 hover:bg-white/80 border border-gray-200/80"
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-orange-100 bg-white px-4 py-4 space-y-2 shadow-lg">
          {links.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                item.active
                  ? "bg-gray-900 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
            <Link
              href="/cafe-demo/auth/login"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-800"
            >
              Sign In
            </Link>
            <a
              href="#pricing"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2.5 rounded-full bg-gray-900 text-white text-sm font-semibold"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
