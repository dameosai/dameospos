"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { User, Settings, Lock, LogOut, BadgeCheck } from "lucide-react";
import { getStoredAgentProfile, LOGGED_IN_AGENT } from "./ordersStore";
import { DEFAULT_AGENT_USERNAME } from "../auth/authStore";

export default function ProfileDropdown({
  isOpen,
  onClose,
  onLock,
  onLogout,
}) {
  const dropdownRef = useRef(null);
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

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-12 w-64 bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 transition-colors"
    >
      {/* Agent Name & ID Header */}
      <div className="p-4 border-b border-gray-100 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#1e2722]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#254d38]/30 dark:border-emerald-500/40 shrink-0 bg-gray-100 dark:bg-[#161d19]">
            <Image
              src={agentProfile.avatar}
              alt={agentProfile.name}
              width={40}
              height={40}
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
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30">
                ID: {LOGGED_IN_AGENT.id}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono truncate">
                @{agentProfile.username || DEFAULT_AGENT_USERNAME}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Links */}
      <div className="p-1.5 space-y-0.5 text-xs">
        <Link
          href="/cafe-demo/kitchen/profile"
          onClick={onClose}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722] hover:text-gray-900 dark:hover:text-white font-semibold transition text-left"
        >
          <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <span>Profile</span>
        </Link>

        <Link
          href="/cafe-demo/kitchen/setting"
          onClick={onClose}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722] hover:text-gray-900 dark:hover:text-white font-semibold transition text-left"
        >
          <Settings className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <span>Setting</span>
        </Link>

        <div className="my-1 border-t border-gray-100 dark:border-[#27352d]" />

        <button
          type="button"
          onClick={() => {
            onClose();
            onLock();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-semibold transition cursor-pointer text-left"
        >
          <Lock className="w-4 h-4" />
          <span>Lock</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onLogout();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-semibold transition cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
