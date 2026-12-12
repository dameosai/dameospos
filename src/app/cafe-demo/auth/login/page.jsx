"use client";

import { useState } from "react";
import Image from "next/image";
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
import { verifyAgentPasswordCredentials } from "@/components/auth/authStore";

import { request } from "@/components/client";
export default function AuthLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [current, setCurrent] = useState("");
  const [challenge, setChallenge] = useState(false);
  const [code, setCode] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    if (current) {
      try {
        await request("password", { current, password });
        setCurrent("");
        setPassword("");
        setError("Password changed. Please sign in again.");
      } catch (e) {
        setError(e.message);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
    const result = await verifyAgentPasswordCredentials(
      identifier,
      password,
      code,
    );
    if (result.challenge) {
      setError(result.error || "");
      setChallenge(true);
      setIsSubmitting(false);
      return;
    }
    if (result.mustChange) {
      setCurrent(password);
      setPassword("");
      setIsSubmitting(false);
      setChallenge(false);
      setCode("");
      return;
    }
    if (!result.ok) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    const department = result.user?.department;
    if (department === "Admin") {
      location.replace("/cafe-demo/admin/dashboard");
    } else if (department === "Kitchen") {
      location.replace("/cafe-demo/kitchen/order");
    } else if (department === "User") {
      location.replace("/");
    } else {
      location.replace("/cafe-demo/pos/pos");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 flex flex-col justify-between p-6 font-sans transition-colors duration-200">
      {/* Top Bar */}
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <Image
            src="/logo/dameosai.png"
            alt="DameosPOS"
            width={144}
            height={36}
            priority
            className="h-9 w-auto object-contain"
          />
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
              {current ? "Change password" : "Welcome Back"}
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {current
                ? "Choose a new password of at least 12 characters."
                : "Enter your email or username and password to access the POS terminal."}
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
                  readOnly={!!current}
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
                  autoComplete={current ? "new-password" : "current-password"}
                  placeholder={current ? "New password" : "Enter your password"}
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

            {challenge && (
              <input
                required
                autoComplete="one-time-code"
                className="w-full border rounded-lg p-3"
                placeholder="Verification code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] disabled:opacity-60 text-white font-semibold rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? "Signing In..."
                  : current
                    ? "Change password"
                    : "Sign In"}
              </span>
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[11px] text-gray-400 dark:text-gray-500">
        DameosPOS Terminal &bull; Secure Agent Access
      </div>
    </div>
  );
}
