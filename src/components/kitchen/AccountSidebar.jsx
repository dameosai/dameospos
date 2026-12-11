"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  User,
  Settings,
  Lock,
  LogOut,
  ArrowLeft,
  BadgeCheck,
} from "lucide-react";
import { getStoredAgentProfile, LOGGED_IN_AGENT } from "./ordersStore";
import {
  DEFAULT_AGENT_USERNAME,
  lockTerminal,
  logoutTerminal,
} from "../auth/authStore";

export default function AccountSidebar({
  children,
  containerClassName = "max-w-5xl mx-auto",
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [agentProfile, setAgentProfile] = useState({
    name: LOGGED_IN_AGENT.name,
    avatar: LOGGED_IN_AGENT.avatar,
  });

  useEffect(() => {
    const syncProfile = () => setAgentProfile(getStoredAgentProfile());
    syncProfile();
    window.addEventListener("DameosPOS_pos_data_updated", syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener("DameosPOS_pos_data_updated", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  const handleLock = () => {
    lockTerminal();
    router.push("/cafe-demo/kitchen/auth/login?mode=lock");
  };

  const handleLogout = () => {
    logoutTerminal();
    router.push("/cafe-demo/auth/login");
  };

  const navLinks = [
    {
      label: "Profile",
      description: "Agent identity & session",
      href: "/cafe-demo/kitchen/profile",
      icon: User,
      isActive: pathname === "/cafe-demo/kitchen/profile",
    },
    {
      label: "Setting",
      description: "PIN security & display",
      href: "/cafe-demo/kitchen/setting",
      icon: Settings,
      isActive: pathname === "/cafe-demo/kitchen/setting",
    },
  ];

  return (
    <div className={containerClassName}>
      {/* Back to Kitchen Terminal */}
      <div className="mb-4">
        <Link
          href="/cafe-demo/kitchen/order"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-[#254d38] dark:hover:text-emerald-400 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Kitchen Terminal</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Sidebar */}
        <aside className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-4 shadow-sm space-y-4 md:sticky md:top-24 transition-colors">
          {/* Agent Mini Card */}
          <div className="p-3 rounded-2xl bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-100 dark:border-[#27352d] flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#254d38]/30 dark:border-emerald-500/40 shrink-0 bg-white dark:bg-[#161d19]">
              <Image
                src={agentProfile.avatar}
                alt={agentProfile.name}
                width={44}
                height={44}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
                  {agentProfile.name}
                </p>
                <BadgeCheck className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400 shrink-0" />
              </div>
              <p className="text-[11px] font-mono text-[#254d38] dark:text-emerald-400 font-semibold mt-0.5">
                ID: {LOGGED_IN_AGENT.id}
              </p>
              <p className="text-[10px] font-mono text-gray-400 dark:text-gray-500 truncate">
                @{agentProfile.username || DEFAULT_AGENT_USERNAME}
              </p>
            </div>
          </div>

          {/* Interlinked Navigation */}
          <nav className="space-y-1.5" aria-label="Account navigation">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Account & Terminal
            </p>
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all ${
                    item.isActive
                      ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      item.isActive
                        ? "bg-white/15 text-white"
                        : "bg-gray-100 dark:bg-[#1e2722] text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-bold leading-tight">
                      {item.label}
                    </span>
                    <span
                      className={`block text-[10px] mt-0.5 ${
                        item.isActive
                          ? "text-emerald-100/90"
                          : "text-gray-400 dark:text-gray-500"
                      }`}
                    >
                      {item.description}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Security Actions */}
          <div className="pt-2 border-t border-gray-100 dark:border-[#27352d] space-y-1.5 text-xs">
            <button
              type="button"
              onClick={handleLock}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-semibold transition cursor-pointer text-left"
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>Lock Terminal</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-semibold transition cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 space-y-6">{children}</div>
      </div>
    </div>
  );
}
