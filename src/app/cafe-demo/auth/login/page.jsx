"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import ThemeToggle from "@/components/pos/ThemeToggle";
import {
  DEFAULT_AGENT_USERNAME,
  DEFAULT_AGENT_PASSWORD,
  verifyAgentPasswordCredentials,
} from "@/components/auth/authStore";

export default function AuthLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = verifyAgentPasswordCredentials(identifier, password);
    if (!result.ok) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    const department = result.user?.department;
    if (department === "Admin") {
      router.push("/cafe-demo/admin/dashboard");
    } else if (department === "Kitchen") {
      router.push("/cafe-demo/kitchen/order");
    } else {
      router.push("/cafe-demo/pos/pos");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 flex flex-col justify-between p-6 font-sans transition-colors duration-200">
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
                opacity="0.5"
              />
            </svg>
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-gray-900 dark:text-white block leading-none">
              Sajiwa POS
            </span>
            <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              Account Sign In
            </span>
          </div>
        </div>

        <ThemeToggle />
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md mx-auto my-8">
        <div className="bg-white dark:bg-[#161d19] rounded-3xl border border-gray-100 dark:border-[#27352d] p-7 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center mx-auto border border-[#254d38]/15 dark:border-emerald-700/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Welcome Back
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Enter your email or username and password to access the POS terminal.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label
                htmlFor="login-identifier"
                className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
              >
                Email or Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-identifier"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="username or email"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError("");
                  }}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block font-semibold text-gray-700 dark:text-gray-300"
                >
                  Password
                </label>
                <Link
                  href="/cafe-demo/auth/forgot-password"
                  className="text-[11px] font-semibold text-[#254d38] dark:text-emerald-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  className="w-full pl-10 pr-10 py-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] disabled:opacity-60 text-white font-semibold rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[11px] text-gray-400 dark:text-gray-500">
        Sajiwa POS Terminal &bull; Secure Agent Access
      </div>
    </div>
  );
}
