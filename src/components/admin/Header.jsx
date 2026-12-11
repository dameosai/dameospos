"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Search, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/pos/ThemeToggle";
import { getStoredAgentProfile, LOGGED_IN_AGENT } from "@/components/pos/ordersStore";

/**
 * Reusable Admin Top Header matching the reference layout with title/subtitle on the left
 * and pill search, ThemeToggle, and Admin user profile on the right.
 */
export default function Header({
  title = "Dashboard Overview",
  subtitle = "Welcome back! Your restaurant's performance view",
  searchQuery = "",
  onSearchChange,
  searchPlaceholder = "Search orders, guests, products... (Ctrl+/)",
  onOpenSidebar,
}) {
  const searchInputRef = useRef(null);
  const [profile, setProfile] = useState({
    name: LOGGED_IN_AGENT.name,
    username: "admin@DameosPOS.pos",
    avatar: LOGGED_IN_AGENT.avatar,
  });

  useEffect(() => {
    let cancelled = false;
    const syncProfile = () => {
      if (!cancelled) {
        setProfile(getStoredAgentProfile());
      }
    };

    Promise.resolve().then(syncProfile);
    window.addEventListener("DameosPOS_pos_data_updated", syncProfile);
    window.addEventListener("storage", syncProfile);

    return () => {
      cancelled = true;
      window.removeEventListener("DameosPOS_pos_data_updated", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  // Keyboard shortcut: Ctrl+/ or Cmd+/ focuses search input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const displayEmail =
    profile.email ||
    (profile.username && profile.username.includes("@")
      ? profile.username
      : "admin@DameosPOS.pos");

  return (
    <header className="border-b border-gray-200/90 dark:border-[#27352d] px-4 sm:px-6 py-3.5 sticky top-0 z-30 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors duration-200">
      {/* Left: Mobile Menu Trigger + Title & Subtitle */}
      <div className="flex items-center gap-3 min-w-0">
        {onOpenSidebar && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-xl bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] text-gray-700 dark:text-gray-300 hover:bg-[#e8efe9] dark:hover:bg-[#25322b] transition cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight truncate">
            {title}
          </h1>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right: Pill Search, ThemeToggle & Admin Profile */}
      <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap sm:flex-nowrap">
        <div className="relative flex-1 sm:w-72 md:w-80">
          <Search className="w-4 h-4 text-gray-500 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search dashboard records"
            className="w-full pl-10 pr-8 py-2.5 bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] rounded-full text-xs font-medium text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-500 focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#1e2722] transition-colors"
          />
          {searchQuery && onSearchChange && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />

          <div className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-full bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d]">
            <div className="relative w-8 h-8 rounded-full border border-[#254d38]/20 dark:border-[#27352d] bg-white dark:bg-[#161d19] shrink-0">
              <Image
                src={profile.avatar || LOGGED_IN_AGENT.avatar}
                alt={profile.name || "Admin User"}
                width={32}
                height={32}
                unoptimized
                className="w-full h-full rounded-full object-cover"
              />
              <span
                title="Online"
                className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[#f4f7f5] dark:ring-[#1e2722]"
              />
            </div>

            <div className="hidden md:block min-w-0 leading-tight">
              <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                {profile.name || "Admin User"}
              </p>
              <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate">
                {displayEmail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
