"use client";

import Image from "next/image";
import { X, Ban, ShieldCheck } from "lucide-react";

export default function UserDisableModal({ isOpen, user, onClose, onConfirm }) {
  if (!isOpen || !user) return null;

  const isCurrentlyDisabled = user.status === "Disabled";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-3xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                isCurrentlyDisabled
                  ? "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border-[#254d38]/20 dark:border-emerald-700/30"
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/50"
              }`}
            >
              {isCurrentlyDisabled ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <Ban className="w-4 h-4" />
              )}
            </div>
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
              {isCurrentlyDisabled ? "Enable User Profile" : "Disable User Profile"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close disable confirmation"
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-2xl bg-[#f4f7f5] dark:bg-[#1b241f] border border-gray-200/80 dark:border-[#27352d] flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200 dark:border-[#27352d] shrink-0 bg-white dark:bg-[#161d19]">
              <Image
                src={user.avatar}
                alt={user.name}
                width={48}
                height={48}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                {user.name}
              </p>
              <p className="text-xs font-mono text-[#254d38] dark:text-emerald-400 font-semibold">
                {user.userId} &bull; @{user.username}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                {user.role}
              </p>
            </div>
          </div>

          {isCurrentlyDisabled ? (
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              Re-enable <strong>{user.name}</strong>&apos;s profile? Once enabled,
              this operator will be able to sign in again across POS and Kitchen
              terminals.
            </p>
          ) : (
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              Are you sure you want to disable <strong>{user.name}</strong>&apos;s
              profile? While disabled, this user will not be able to log in and will
              receive the error{" "}
              <span className="font-semibold text-red-600 dark:text-red-400">
                &quot;Account not active or not found.&quot;
              </span>
            </p>
          )}

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#27352d] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(user.userId)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs transition cursor-pointer ${
                isCurrentlyDisabled
                  ? "bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348]"
                  : "bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500"
              }`}
            >
              {isCurrentlyDisabled ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Enable Profile</span>
                </>
              ) : (
                <>
                  <Ban className="w-3.5 h-3.5" />
                  <span>Disable Profile</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
