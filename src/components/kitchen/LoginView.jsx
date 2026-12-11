"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  KeyRound,
  Lock,
  LogIn,
  Delete,
  Eye,
  EyeOff,
  AlertCircle,
  LogOut,
} from "lucide-react";
import ThemeToggle from "@/components/pos/ThemeToggle";
import { getStoredAgentProfile, LOGGED_IN_AGENT } from "@/components/kitchen/ordersStore";
import {
  DEFAULT_AGENT_USERNAME,
  verifyAgentCredentials,
  logoutTerminal,
} from "./authStore";

export default function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isLockMode = searchParams.get("mode") === "lock";

  const [username, setUsername] = useState(isLockMode ? DEFAULT_AGENT_USERNAME : "");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agentProfile, setAgentProfile] = useState({
    name: LOGGED_IN_AGENT.name,
    username: DEFAULT_AGENT_USERNAME,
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
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (isLockMode) {
        setUsername(DEFAULT_AGENT_USERNAME);
      }
      setPin("");
      setError("");
    });
    return () => {
      cancelled = true;
    };
  }, [isLockMode]);

  const handleDigit = (digit) => {
    setError("");
    if (pin.length < 6) {
      setPin((prev) => prev + digit);
    }
  };

  const handleBackspace = () => {
    setError("");
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setError("");
    setPin("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = verifyAgentCredentials(username, pin);
    if (!result.ok) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    router.push("/cafe-demo/kitchen/order");
  };

  const handleSwitchUser = () => {
    logoutTerminal();
    setUsername("");
    setPin("");
    setError("");
    router.replace("/cafe-demo/auth/login");
  };

  return (
    <div className="min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 flex flex-col justify-between p-6 font-sans transition-colors duration-200 select-none">
      {/* Top Bar */}
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#254d38] text-white flex items-center justify-center shadow-xs">
            <svg viewBox="0 0 32 32" className="w-5 h-5 fill-current">
              <path
                d="M12.5 4C9.5 4 7 7.5 7 12c0 3.5 1.5 6 3.8 7.3l-1.8 4.2C8.6 24.3 9.4 25 10.3 25c.3 0 .7-.1.9-.3l4.3-3.6c.5.1 1 .2 1.5.2 6 0 10-5 10-10.5C27 6.5 20.5 4 12.5 4z"
                opacity="0.9"
              />
              <path
                d="M19.5 28c3 0 5.5-3.5 5.5-8 0-3.5-1.5-6-3.8-7.3l1.8-4.2c.4-.8-.4-1.5-1.3-1.5-.3 0-.7.1-.9.3l-4.3 3.6c-.5-.1-1-.2-1.5-.2-6 0-10 5-10 10.5C5 25.5 11.5 28 19.5 28z"
                opacity="0.6"
              />
            </svg>
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-gray-900 dark:text-white block leading-none">
              DameosPOS
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
              Kitchen Terminal Authentication
            </span>
          </div>
        </div>

        <ThemeToggle />
      </div>

      {/* Main Auth Card */}
      <div className="w-full max-w-md mx-auto my-8 bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-7 shadow-xl transition-colors">
        {/* Header / Mode Badge */}
        <div className="text-center mb-6">
          {isLockMode ? (
            <div className="flex flex-col items-center">
              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#254d38] dark:border-emerald-500 p-0.5 bg-gray-100 dark:bg-[#1e2722]">
                  <Image
                    src={agentProfile.avatar}
                    alt={agentProfile.name}
                    width={64}
                    height={64}
                    unoptimized
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
                <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center border-2 border-white dark:border-[#161d19] shadow-xs">
                  <Lock className="w-3.5 h-3.5" />
                </span>
              </div>
              <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">
                Terminal Locked
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {agentProfile.name} &bull;{" "}
                <span className="font-mono text-gray-500 dark:text-gray-400">
                  @{agentProfile.username}
                </span>{" "}
                &bull;{" "}
                <span className="font-mono font-semibold text-[#254d38] dark:text-emerald-400">
                  {LOGGED_IN_AGENT.id}
                </span>
              </p>
            </div>
          ) : (
            <div>
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl overflow-hidden border-2 border-[#254d38] dark:border-emerald-500 p-0.5 bg-gray-100 dark:bg-[#1e2722] shadow-xs">
                <Image
                  src={agentProfile.avatar}
                  alt={agentProfile.name}
                  width={64}
                  height={64}
                  unoptimized
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                Kitchen Agent Login
              </h1>
              <p className="text-xs font-semibold text-[#254d38] dark:text-emerald-400 mt-1">
                {agentProfile.name}{" "}
                <span className="font-mono text-gray-500 dark:text-gray-400 font-normal">
                  (@{agentProfile.username})
                </span>
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                Enter your username and the security PIN configured in Setting.
              </p>
            </div>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 rounded-xl p-3 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                readOnly={isLockMode}
                placeholder="e.g. angelina"
                value={username}
                onChange={(e) => {
                  setError("");
                  setUsername(e.target.value);
                }}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-semibold transition focus:outline-none ${
                  isLockMode
                    ? "bg-gray-100 dark:bg-[#1a231e] border-gray-200 dark:border-[#27352d] text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    : "bg-[#fbfbfa] dark:bg-[#1e2722] border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white focus:border-[#254d38] dark:focus:border-emerald-500"
                }`}
              />
            </div>
          </div>

          {/* PIN Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Security PIN
              </label>
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-pointer"
              >
                {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPin ? "Hide" : "Show"}</span>
              </button>
            </div>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="••••"
                value={pin}
                onChange={(e) => {
                  setError("");
                  setPin(e.target.value.replace(/\D/g, ""));
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl text-sm font-mono font-bold tracking-[0.35em] focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Touch-Friendly Kitchen PIN Keypad */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="py-2.5 rounded-xl bg-gray-50 dark:bg-[#1e2722] hover:bg-gray-100 dark:hover:bg-[#25322b] border border-gray-200/80 dark:border-[#27352d] text-sm font-bold text-gray-800 dark:text-gray-100 active:scale-95 transition cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="py-2.5 rounded-xl bg-gray-50 dark:bg-[#1e2722] hover:bg-red-50 dark:hover:bg-red-950/30 border border-gray-200/80 dark:border-[#27352d] text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 active:scale-95 transition cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleDigit("0")}
              className="py-2.5 rounded-xl bg-gray-50 dark:bg-[#1e2722] hover:bg-gray-100 dark:hover:bg-[#25322b] border border-gray-200/80 dark:border-[#27352d] text-sm font-bold text-gray-800 dark:text-gray-100 active:scale-95 transition cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="py-2.5 rounded-xl bg-gray-50 dark:bg-[#1e2722] hover:bg-gray-100 dark:hover:bg-[#25322b] border border-gray-200/80 dark:border-[#27352d] text-gray-600 dark:text-gray-300 flex items-center justify-center active:scale-95 transition cursor-pointer"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !username.trim() || pin.length < 4}
            className={`w-full py-3 px-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm transition-all shadow-md cursor-pointer ${
              !username.trim() || pin.length < 4
                ? "bg-gray-200 dark:bg-[#1f2923] text-gray-400 dark:text-gray-600 cursor-not-allowed shadow-none"
                : "bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white active:scale-98"
            }`}
          >
            {isLockMode ? <Lock className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            <span>{isLockMode ? "Unlock Terminal" : "Sign In to Kitchen"}</span>
          </button>

          {isLockMode && (
            <button
              type="button"
              onClick={handleSwitchUser}
              className="w-full py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout & Switch User</span>
            </button>
          )}
        </form>

        {/* Helper Hint */}
        <div className="mt-5 pt-4 border-t border-gray-100 dark:border-[#27352d] text-center text-[11px] text-gray-400 dark:text-gray-500">
          Default PIN:{" "}
          <span className="font-mono font-semibold text-gray-600 dark:text-gray-300">1234</span>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[11px] text-gray-400 dark:text-gray-500">
        DameosPOS Healthy Dining &bull; Secured Kitchen Terminal 01
      </div>
    </div>
  );
}
