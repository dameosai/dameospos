"use client";
import { agent } from "../client";

import Image from "next/image";
import {
  X,
  User,
  ShieldCheck,
  KeyRound,
  Lock,
  Terminal,
  BadgeCheck,
} from "lucide-react";
import { LOGGED_IN_AGENT } from "./ordersStore";

export default function ProfileModal({
  isOpen,
  onClose,
  onOpenSettings,
  onLock,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#254d38] dark:text-emerald-400" />
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Agent Profile
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Avatar & Identity Banner */}
          <div className="flex items-center gap-4 bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 rounded-2xl p-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#254d38] dark:border-emerald-500 p-0.5 shrink-0 bg-white dark:bg-[#161d19]">
              <Image
                src={LOGGED_IN_AGENT.avatar}
                alt={LOGGED_IN_AGENT.name}
                width={64}
                height={64}
                unoptimized
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white truncate">
                  {LOGGED_IN_AGENT.name}
                </h3>
                <BadgeCheck className="w-4 h-4 text-[#254d38] dark:text-emerald-400 shrink-0" />
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 font-medium mt-0.5">
                {LOGGED_IN_AGENT.role}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="bg-white dark:bg-[#161d19] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/30 dark:border-emerald-600/30 font-mono text-[11px] font-bold px-2 py-0.5 rounded-md">
                  ID: {LOGGED_IN_AGENT.id}
                </span>
                <span className="text-[11px] text-gray-500 dark:text-gray-400 font-mono">
                  @{agent.username || ""}
                </span>
              </div>
            </div>
          </div>

          {/* Details List */}
          <div className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] rounded-2xl divide-y divide-gray-100 dark:divide-[#27352d] text-xs">
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                Assigned Terminal
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Terminal 01 (Main Floor)
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Session Status
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Active & Verified
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                Login Username
              </span>
              <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
                {agent.username || ""}
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="flex-1 py-2.5 px-4 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white text-xs font-semibold rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Manage PIN in Setting</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLock();
              }}
              className="py-2.5 px-4 border border-gray-200 dark:border-[#2f3f36] bg-white dark:bg-[#1e2722] hover:bg-gray-50 dark:hover:bg-[#25322b] text-gray-700 dark:text-gray-200 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
