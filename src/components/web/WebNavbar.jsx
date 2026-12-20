"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, MapPin, User, Menu, X, Flame } from "lucide-react";
import { useState } from "react";
import ThemeToggle from "@/components/pos/ThemeToggle";

const NAV_LINKS = [
  { label: "Home", href: "/web" },
  { label: "Menu", href: "/web/menu" },
  { label: "Deals", href: "/web/deals" },
  { label: "Stores", href: "/web/stores" },
  { label: "Profile", href: "/web/profile" },
];

export default function WebNavbar({ orderMode, setOrderMode, cartCount, onOpenCart }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0e0f11]/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/web" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#d62323] text-white flex items-center justify-center shadow-sm">
            <Flame className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-neutral-900 dark:text-white">
              Dameos<span className="text-[#d62323]">Bites</span>
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-neutral-500">
              Pakistan
            </span>
          </div>
        </Link>

        {/* Delivery / Pickup Toggle (Desktop) */}
        <div className="hidden md:flex items-center bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
          {["delivery", "pickup"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setOrderMode(mode)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition cursor-pointer ${
                orderMode === mode
                  ? "bg-[#d62323] text-white shadow-xs"
                  : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              }`}
            >
              {mode === "delivery" ? "Delivery" : "Pick-up"}
            </button>
          ))}
        </div>

        {/* Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/web"
                ? pathname === "/web"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition ${
                  active
                    ? "bg-[#d62323]/10 text-[#d62323]"
                    : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/web/stores"
            aria-label="Find stores"
            className="hidden sm:flex w-9 h-9 rounded-xl border border-neutral-200 dark:border-neutral-800 items-center justify-center text-neutral-700 dark:text-neutral-300 hover:border-[#d62323] hover:text-[#d62323] transition"
          >
            <MapPin className="w-4 h-4" />
          </Link>
          <Link
            href="/web/profile"
            aria-label="Account profile"
            className="hidden sm:flex w-9 h-9 rounded-xl border border-neutral-200 dark:border-neutral-800 items-center justify-center text-neutral-700 dark:text-neutral-300 hover:border-[#d62323] hover:text-[#d62323] transition"
          >
            <User className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 px-3.5 h-9 rounded-xl bg-[#d62323] hover:bg-[#b81b1b] text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bucket</span>
            <span className="min-w-5 h-5 px-1 rounded-full bg-white text-[#d62323] text-[10px] font-extrabold flex items-center justify-center">
              {cartCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden w-9 h-9 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0e0f11] px-4 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-1.5 pb-2">
            {["delivery", "pickup"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setOrderMode(mode)}
                className={`py-2 rounded-xl text-xs font-bold uppercase ${
                  orderMode === mode
                    ? "bg-[#d62323] text-white"
                    : "bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300"
                }`}
              >
                {mode === "delivery" ? "Delivery" : "Pick-up"}
              </button>
            ))}
          </div>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
