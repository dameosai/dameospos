"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  MessageCircle,
  Mail,
  Clock,
  RotateCcw,
} from "lucide-react";
import ThemeToggle from "@/components/pos/ThemeToggle";
import {
  verifyAgentIdentifier,
  setStoredPassword,
} from "@/components/auth/authStore";

const CODE_LENGTH = 4;
const RESEND_TIMER_SECONDS = 30;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Step 1: Email or Username + Channel
  const [identifier, setIdentifier] = useState("");
  const [deliveryChannel, setDeliveryChannel] = useState("whatsapp");

  // Step 2: 4-digit OTP (4 separate inputs) + 30s timer
  const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_TIMER_SECONDS);
  const [resendNotice, setResendNotice] = useState("");
  const otpRefs = useRef([]);

  // Step 3: New Password & Confirm Password
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  // Alerts
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // 30-second countdown timer in Step 2
  useEffect(() => {
    if (step !== 2 || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const channelLabel =
    deliveryChannel === "whatsapp" ? "WhatsApp" : "Email";

  // Step 1 submit
  const handleIdentifierSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const check = verifyAgentIdentifier(identifier);
    if (!check.ok) {
      setError(check.error);
      return;
    }

    setOtpDigits(["", "", "", ""]);
    setSecondsLeft(RESEND_TIMER_SECONDS);
    setResendNotice(`A 4-digit verification code has been sent via ${channelLabel}.`);
    setStep(2);
    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 50);
  };

  // Step 2 OTP handlers
  const handleOtpChange = (index, rawValue) => {
    setError("");
    const digit = rawValue.replace(/\D/g, "").slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);

    if (digit && index < CODE_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!otpDigits[index] && index > 0) {
        const updated = [...otpDigits];
        updated[index - 1] = "";
        setOtpDigits(updated);
        otpRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, CODE_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    setError("");

    const updated = ["", "", "", ""];
    for (let i = 0; i < pasted.length; i += 1) {
      updated[i] = pasted[i];
    }
    setOtpDigits(updated);

    const nextIndex = Math.min(pasted.length, CODE_LENGTH - 1);
    otpRefs.current[nextIndex]?.focus();
  };

  const handleResendCode = (channelOverride) => {
    if (secondsLeft > 0) return;
    const nextChannel = channelOverride || deliveryChannel;
    if (channelOverride) {
      setDeliveryChannel(channelOverride);
    }
    setError("");
    setOtpDigits(["", "", "", ""]);
    setSecondsLeft(RESEND_TIMER_SECONDS);
    setResendNotice(
      `A new 4-digit code has been sent to your ${
        nextChannel === "whatsapp" ? "WhatsApp" : "Email"
      }.`
    );
    otpRefs.current[0]?.focus();
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    setError("");
    const code = otpDigits.join("");
    if (!/^\d{4}$/.test(code)) {
      setError("Please enter 4 digits of verification code.");
      return;
    }

    setStep(3);
  };

  // Step 3 submit
  const handleResetPassword = (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setStoredPassword(newPassword);
    setSuccessMsg("Password updated successfully! Redirecting to sign in...");
    setTimeout(() => {
      router.push("/cafe-demo/auth/login");
    }, 1200);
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
              DameosPOS
            </span>
            <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              Password Recovery
            </span>
          </div>
        </div>

        <ThemeToggle />
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md mx-auto my-8">
        <div className="bg-white dark:bg-[#161d19] rounded-3xl border border-gray-100 dark:border-[#27352d] p-7 sm:p-8 shadow-sm space-y-6">
          {/* Header & Stepper */}
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center mx-auto border border-[#254d38]/15 dark:border-emerald-700/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Forgot Password
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {step === 1 && "Step 1 of 3: Enter your email or username."}
                {step === 2 &&
                  `Step 2 of 3: Enter the 4-digit code sent via ${channelLabel}.`}
                {step === 3 && "Step 3 of 3: Create your new password."}
              </p>
            </div>

            {/* 3-Step Progress Bar */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { num: 1, label: "Account" },
                { num: 2, label: "4-Digit Code" },
                { num: 3, label: "New Password" },
              ].map((item) => {
                const active = step === item.num;
                const done = step > item.num;
                return (
                  <div key={item.num} className="space-y-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        done || active
                          ? "bg-[#254d38] dark:bg-emerald-500"
                          : "bg-gray-200 dark:bg-[#27352d]"
                      }`}
                    />
                    <span
                      className={`block text-[10px] font-bold text-center uppercase tracking-wider ${
                        active
                          ? "text-[#254d38] dark:text-emerald-400"
                          : done
                          ? "text-gray-700 dark:text-gray-300"
                          : "text-gray-400 dark:text-gray-500"
                      }`}
                    >
                      {item.num}. {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* STEP 1: EMAIL OR USERNAME */}
          {step === 1 && (
            <form onSubmit={handleIdentifierSubmit} className="space-y-4 text-xs">
              <div>
                <label
                  htmlFor="forgot-identifier"
                  className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
                >
                  Email or Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="forgot-identifier"
                    type="text"
                    required
                    placeholder="angelina or angelina.jolie@DameosPOS.pos"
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
                <span className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Send Verification Code Via
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
                    { id: "email", label: "Email", icon: Mail },
                  ].map((ch) => {
                    const Icon = ch.icon;
                    const selected = deliveryChannel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setDeliveryChannel(ch.id)}
                        className={`p-2.5 rounded-xl border font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                          selected
                            ? "border-[#254d38] dark:border-emerald-500 bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-300"
                            : "border-gray-200 dark:border-[#2c3b32] bg-[#fbfbfa] dark:bg-[#1e2722] text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{ch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white font-semibold rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Send 4-Digit Code</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STEP 2: 4-DIGIT CODE (4 SEPARATE BOXES) + 30s TIMER */}
          {step === 2 && (
            <form onSubmit={handleVerifyCode} className="space-y-5 text-xs">
              {resendNotice && (
                <div className="p-3 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 text-[#254d38] dark:text-emerald-300 text-center font-medium">
                  {resendNotice}
                </div>
              )}

              <div>
                <span className="block font-semibold text-gray-700 dark:text-gray-300 mb-3 text-center">
                  Enter 4-Digit Verification Code
                </span>
                <div
                  className="grid grid-cols-4 gap-3 max-w-[260px] mx-auto"
                  onPaste={handleOtpPaste}
                >
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      aria-label={`Verification digit ${idx + 1}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-full h-14 text-center text-xl font-bold bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-2xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 focus:ring-2 focus:ring-[#254d38]/15 dark:focus:ring-emerald-500/20"
                    />
                  ))}
                </div>
              </div>

              {/* 30-second countdown & Resend to WhatsApp / Email */}
              <div className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] rounded-2xl p-3.5 space-y-2.5 text-center">
                {secondsLeft > 0 ? (
                  <div className="flex items-center justify-center gap-1.5 text-gray-600 dark:text-gray-300 font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                    <span>
                      Resend available in{" "}
                      <strong className="text-gray-900 dark:text-white tabular-nums">
                        {secondsLeft}s
                      </strong>
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                      Send code again via:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleResendCode("whatsapp")}
                        className="py-2 px-3 rounded-xl border border-[#254d38]/30 dark:border-emerald-700/40 bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-300 font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResendCode("email")}
                        className="py-2 px-3 rounded-xl border border-[#254d38]/30 dark:border-emerald-700/40 bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-300 font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email</span>
                      </button>
                    </div>
                  </div>
                )}

                {secondsLeft > 0 && (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-400 dark:text-gray-500 cursor-not-allowed"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Send to WhatsApp / Email ({secondsLeft}s)</span>
                  </button>
                )}
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep(1);
                  }}
                  className="px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2c3b32] text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-[#1e2722] transition cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white font-semibold rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Verify Code</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: NEW PASSWORD & CONFIRM PASSWORD */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="new-password"
                    className="block font-semibold text-gray-700 dark:text-gray-300"
                  >
                    New Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#254d38] dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {showPasswords ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="new-password"
                    type={showPasswords ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError("");
                    }}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="confirm-new-password"
                    type={showPasswords ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError("");
                    }}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white font-semibold rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Update Password</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-gray-100 dark:border-[#27352d] text-center">
            <Link
              href="/cafe-demo/auth/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#254d38] dark:text-emerald-400 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[11px] text-gray-400 dark:text-gray-500">
        DameosPOS Terminal &bull; Secure Agent Access
      </div>
    </div>
  );
}
