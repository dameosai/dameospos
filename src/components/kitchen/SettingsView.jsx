"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Printer,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Shield,
  ShieldCheck,
  MessageCircle,
  Mail,
  QrCode,
  Copy,
  Check,
  X,
} from "lucide-react";
import PrinterSettings from "../printer/PrinterSettings";
import AccountSidebar from "./AccountSidebar";
import PasswordConfirmModal from "../auth/PasswordConfirmModal";
import { LOGGED_IN_AGENT } from "./ordersStore";
import {
  getStoredPin,
  DEFAULT_AGENT_PIN,
  getStoredTwoFactor,
} from "../auth/authStore";

const SETTING_TABS = [
  { id: "printer", label: "Printer", icon: Printer },
  { id: "password", label: "Password", icon: Lock },
  { id: "pin", label: "PIN", icon: KeyRound },
  { id: "two_factor", label: "2-Step Authentication", icon: ShieldCheck },
];

import { agent, request, write } from "../client";
export default function SettingsView() {
  const [setup, setSetup] = useState({});
  const AUTHENTICATOR_SECRET = setup.secret;
  const [activeTab, setActiveTab] = useState("password");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  // PIN state
  const [currentPinInput, setCurrentPinInput] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPins, setShowPins] = useState(false);
  const [activePin, setActivePin] = useState(DEFAULT_AGENT_PIN);

  // 2-Step Authentication state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorMethod, setTwoFactorMethod] = useState("authenticator");
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [authenticatorConfigured, setAuthenticatorConfigured] = useState(false);
  const [isAuthSetupModalOpen, setIsAuthSetupModalOpen] = useState(false);
  const [authSetupMode, setAuthSetupMode] = useState("qr");
  const [authVerifyCode, setAuthVerifyCode] = useState("");
  const [authModalError, setAuthModalError] = useState("");
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [pendingFactorSave, setPendingFactorSave] = useState(null);

  // Feedback alerts
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setActivePin(getStoredPin());
      const twoFactor = getStoredTwoFactor();
      setTwoFactorEnabled(Boolean(twoFactor.enabled));
      setTwoFactorMethod(
        twoFactor.method === "sms"
          ? "whatsapp"
          : twoFactor.method || "authenticator",
      );
      setWhatsappEnabled(Boolean(twoFactor.whatsappEnabled));
      setEmailEnabled(Boolean(twoFactor.emailEnabled));
      setAuthenticatorConfigured(Boolean(twoFactor.authenticatorConfigured));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setError("");
    setSuccessMsg("");
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (newPassword.trim().length < 8 || newPassword.trim().length > 12) {
      setError("New password must be between 8 and 12 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    try {
      await request("password", {
        current: currentPassword,
        password: newPassword,
      });
      location.replace("/auth/login");
    } catch (e) {
      setError(e.message);
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccessMsg("Account password updated successfully!");
  };

  const handleSavePin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!/^\d{4,6}$/.test(newPin.trim())) {
      setError("New PIN must be 4 to 6 numeric digits.");
      return;
    }

    if (newPin.trim() !== confirmPin.trim()) {
      setError("New PIN and confirmation do not match.");
      return;
    }

    try {
      await write("pin", { current: currentPinInput, pin: newPin.trim() });
    } catch (e) {
      setError(e.message);
      return;
    }
    setActivePin("••••");
    setCurrentPinInput("");
    setNewPin("");
    setConfirmPin("");
    setSuccessMsg(
      "Kitchen PIN updated successfully! Use this new PIN on the Login & Lock screens.",
    );
  };

  const handleSaveTwoFactor = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const updated = {
      enabled: twoFactorEnabled,
      method: twoFactorMethod,
      authenticatorConfigured,
      whatsappEnabled,
      emailEnabled,
    };
    const currentMethod = LOGGED_IN_AGENT.twoFactor?.enabled ? LOGGED_IN_AGENT.twoFactor?.method : null;
    const nextMethod = updated.enabled ? updated.method : null;
    if (currentMethod && currentMethod !== nextMethod) {
      setPendingFactorSave(updated);
      return;
    }
    try {
      await write("factor/save", updated);
    } catch (e) {
      setError(e.message);
      return;
    }
    setSuccessMsg(
      twoFactorEnabled
        ? "2-Step Authentication has been enabled and saved."
        : "2-Step Authentication preferences saved (currently disabled).",
    );
  };

  const openAuthSetupModal = async () => {
    try {
      setSetup(await request("factor/setup", {}));
    } catch (e) {
      setError(e.message);
      return;
    }
    setAuthSetupMode("qr");
    setAuthVerifyCode("");
    setAuthModalError("");
    setCopiedSecret(false);
    setIsAuthSetupModalOpen(true);
  };

  const handleCopySecret = async () => {
    try {
      await navigator.clipboard.writeText(AUTHENTICATOR_SECRET);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      setCopiedSecret(false);
    }
  };

  const handleActivateAuthenticator = async (e) => {
    e.preventDefault();
    setAuthModalError("");
    if (!/^\d{6}$/.test(authVerifyCode.trim())) {
      setAuthModalError("Enter the 6-digit code from your authenticator app.");
      return;
    }

    const updated = {
      enabled: true,
      method: "authenticator",
      authenticatorConfigured: true,
      whatsappEnabled,
      emailEnabled,
    };
    try {
      await write("factor/save", { ...updated, code: authVerifyCode });
    } catch (e) {
      setAuthModalError(e.message);
      return;
    }
    setAuthenticatorConfigured(true);
    setTwoFactorEnabled(true);
    setTwoFactorMethod("authenticator");
    setIsAuthSetupModalOpen(false);
    setAuthVerifyCode("");
    setSuccessMsg(
      "Authenticator App verified and 2-Step Authentication activated!",
    );
  };

  return (
    <AccountSidebar>
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#254d38] dark:bg-[#27533c] text-white flex items-center justify-center shadow-xs">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Terminal Setting
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {LOGGED_IN_AGENT.name} ({LOGGED_IN_AGENT.id}) — Printer, Password, PIN
              &amp; 2-Step Authentication
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Buttons */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-1.5 shadow-xs flex flex-wrap gap-1.5 transition-colors">
        {SETTING_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 min-w-36 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                isActive
                  ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Card */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl shadow-sm overflow-hidden transition-colors">
        <div className="p-6 space-y-5">
          {/* Alerts */}
          {error && (
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 rounded-xl p-3.5 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl p-3.5 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === "printer" && <PrinterSettings terminal="Kitchen" />}

          {/* TAB 1: PASSWORD */}
          {activeTab === "password" && (
            <>
              <div className="bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 rounded-2xl p-4 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#254d38] dark:bg-[#27533c] text-white flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="text-xs flex-1">
                  <span className="font-bold text-sm text-gray-900 dark:text-white block">
                    Kitchen Account Password
                  </span>
                  <p className="text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                    Update your Kitchen terminal account password. Use a strong
                    password between 8 and 12 characters.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSavePassword} className="space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                    <span>Change Password</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Current Password{" "}
                      <span className="text-gray-400 dark:text-gray-500 font-normal"></span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords ? "text" : "password"}
                        required
                        placeholder="Current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full p-2.5 pr-10 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((prev) => !prev)}
                        aria-label={showPasswords ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                      >
                        {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords ? "text" : "password"}
                        required
                        minLength={8}
                        maxLength={12}
                        placeholder="8 to 12 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full p-2.5 pr-10 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((prev) => !prev)}
                        aria-label={showPasswords ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                      >
                        {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords ? "text" : "password"}
                        required
                        minLength={8}
                        maxLength={12}
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full p-2.5 pr-10 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((prev) => !prev)}
                        aria-label={showPasswords ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                      >
                        {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
                  >
                    Save New Password
                  </button>
                </div>
              </form>
            </>
          )}

          {/* TAB 2: PIN */}
          {activeTab === "pin" && (
            <>
              <div className="bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 rounded-2xl p-4 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#254d38] dark:bg-[#27533c] text-white flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div className="text-xs flex-1">
                  <span className="font-bold text-sm text-gray-900 dark:text-white block">
                    Kitchen Access PIN Configuration
                  </span>
                  <p className="text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                    Set your 4–6 digit security PIN. You will enter this PIN
                    alongside your username on the <strong>Lock</strong>{" "}
                    screens.
                  </p>
                  <span className="inline-block mt-2 text-xs font-mono text-[#254d38] dark:text-emerald-400 font-semibold">
                    Current Active PIN:{" "}
                    {showPins ? activePin : "•".repeat(activePin.length)}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSavePin} className="space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                    <span>Set / Update PIN</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPins((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                  >
                    {showPins ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{showPins ? "Hide PINs" : "Show PINs"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Current PIN{" "}
                      <span className="text-gray-400 dark:text-gray-500 font-normal">
                        {agent.hasPin
                          ? ""
                          : "(use account password for first setup)"}
                      </span>
                    </label>
                    <input
                      type={showPins ? "text" : "password"}
                      required
                      placeholder={agent.hasPin ? "Current PIN" : "Password"}
                      value={currentPinInput}
                      onChange={(e) => setCurrentPinInput(e.target.value)}
                      className="w-full p-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl font-mono tracking-widest focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      New PIN (4–6 digits)
                    </label>
                    <input
                      type={showPins ? "text" : "password"}
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="New PIN"
                      value={newPin}
                      onChange={(e) =>
                        setNewPin(e.target.value.replace(/\D/g, ""))
                      }
                      className="w-full p-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl font-mono tracking-widest focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Confirm New PIN
                    </label>
                    <input
                      type={showPins ? "text" : "password"}
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="Re-enter PIN"
                      value={confirmPin}
                      onChange={(e) =>
                        setConfirmPin(e.target.value.replace(/\D/g, ""))
                      }
                      className="w-full p-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl font-mono tracking-widest focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
                  >
                    Save New PIN
                  </button>
                </div>
              </form>
            </>
          )}

          {/* TAB 3: 2-STEP AUTHENTICATION */}
          {activeTab === "two_factor" && (
            <>
              <div className="bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 rounded-2xl p-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#254d38] dark:bg-[#27533c] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="font-bold text-sm text-gray-900 dark:text-white block">
                      2-Step Authentication
                    </span>
                    <p className="text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                      Add an extra verification step when signing in to your
                      Kitchen terminal account.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setTwoFactorEnabled((prev) => !prev)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
                    twoFactorEnabled
                      ? "bg-[#254d38] dark:bg-[#27533c] text-white border-[#254d38]"
                      : "bg-white dark:bg-[#161d19] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-[#2c3b32]"
                  }`}
                >
                  {twoFactorEnabled ? "Enabled" : "Disabled"}
                </button>
              </div>

              <form
                onSubmit={handleSaveTwoFactor}
                className="space-y-4 text-xs"
              >
                <div>
                  <span className="block font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-[11px] mb-2">
                    Verification Method
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        id: "authenticator",
                        label: "Authenticator App",
                        desc: "6-digit TOTP code",
                        icon: ShieldCheck,
                      },
                      {
                        id: "whatsapp",
                        label: "WhatsApp",
                        desc: "One-time code via WhatsApp",
                        icon: MessageCircle,
                      },
                      {
                        id: "email",
                        label: "Email Code",
                        desc: "One-time code via email",
                        icon: Mail,
                      },
                    ].map((opt) => {
                      const OptIcon = opt.icon;
                      const selected = twoFactorMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTwoFactorMethod(opt.id)}
                          className={`p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-start gap-2.5 ${
                            selected
                              ? "border-[#254d38] dark:border-emerald-500 bg-[#f0f7f3] dark:bg-[#192b21]"
                              : "border-gray-200 dark:border-[#2c3b32] bg-[#fbfbfa] dark:bg-[#1e2722] hover:border-gray-300 dark:hover:border-[#3a4d42]"
                          }`}
                        >
                          <OptIcon
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              selected
                                ? "text-[#254d38] dark:text-emerald-400"
                                : "text-gray-400 dark:text-gray-500"
                            }`}
                          />
                          <div>
                            <span className="block font-bold text-gray-900 dark:text-white">
                              {opt.label}
                            </span>
                            <span className="block text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                              {opt.desc}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {twoFactorMethod === "authenticator" ? (
                  <div className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800 dark:text-gray-200">
                          Authenticator App Setup
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            authenticatorConfigured
                              ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                              : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                          }`}
                        >
                          {authenticatorConfigured ? "Activated" : "Not Setup"}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {authenticatorConfigured
                          ? "Your authenticator app is linked and active for 2-step login verification."
                          : "Link Google Authenticator or Authy using a QR code or setup key."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openAuthSetupModal}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white transition shadow-xs cursor-pointer shrink-0"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>
                        {authenticatorConfigured ? "View / Re-Setup" : "Setup"}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800 dark:text-gray-200">
                          {twoFactorMethod === "whatsapp"
                            ? "WhatsApp Code Sending"
                            : "Email Code Sending"}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            (
                              twoFactorMethod === "whatsapp"
                                ? whatsappEnabled
                                : emailEnabled
                            )
                              ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                              : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                          }`}
                        >
                          {(
                            twoFactorMethod === "whatsapp"
                              ? whatsappEnabled
                              : emailEnabled
                          )
                            ? "On"
                            : "Off"}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {twoFactorMethod === "whatsapp"
                          ? "Send one-time verification codes to your registered WhatsApp account."
                          : "Send one-time verification codes to your registered email account."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (twoFactorMethod === "whatsapp") {
                          setWhatsappEnabled((prev) => !prev);
                        } else {
                          setEmailEnabled((prev) => !prev);
                        }
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition shadow-xs cursor-pointer shrink-0 ${
                        (
                          twoFactorMethod === "whatsapp"
                            ? whatsappEnabled
                            : emailEnabled
                        )
                          ? "bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white border-[#254d38]"
                          : "bg-white dark:bg-[#161d19] hover:bg-gray-50 dark:hover:bg-[#1c2620] text-gray-700 dark:text-gray-200 border-gray-200 dark:border-[#2c3b32]"
                      }`}
                    >
                      {(
                        twoFactorMethod === "whatsapp"
                          ? whatsappEnabled
                          : emailEnabled
                      )
                        ? "Turn Off"
                        : "Turn On"}
                    </button>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
                  >
                    Save 2-Step Settings
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Authenticator App Setup Pop-up Modal */}
      {isAuthSetupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-[#27352d] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                    Setup Authenticator App
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    Scan QR code or enter setup code manually
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthSetupModalOpen(false)}
                aria-label="Close setup modal"
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#1e2722] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* QR vs Code Switcher */}
            <div className="grid grid-cols-2 gap-1.5 bg-gray-100 dark:bg-[#1e2722] p-1 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setAuthSetupMode("qr")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-semibold transition cursor-pointer ${
                  authSetupMode === "qr"
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR Code</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthSetupMode("code")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-semibold transition cursor-pointer ${
                  authSetupMode === "code"
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Setup Code</span>
              </button>
            </div>

            {authSetupMode === "qr" ? (
              <div className="flex flex-col items-center text-center space-y-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] rounded-2xl p-5">
                <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-xs">
                  <img
                    alt="Authenticator QR Code"
                    src={setup.qr}
                    className="w-36 h-36"
                  />
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                  Open Google Authenticator or Authy and scan this QR code for{" "}
                  <strong className="text-gray-800 dark:text-gray-200">
                    {LOGGED_IN_AGENT.id}
                  </strong>
                  .
                </p>
              </div>
            ) : (
              <div className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] rounded-2xl p-4 space-y-2.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Manual Setup Key
                </span>
                <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#2c3b32] rounded-xl px-3.5 py-2.5">
                  <span className="font-mono text-sm font-bold text-[#254d38] dark:text-emerald-400 tracking-wider">
                    {AUTHENTICATOR_SECRET}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySecret}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 text-[11px] font-bold hover:opacity-90 transition cursor-pointer"
                  >
                    {copiedSecret ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Account:{" "}
                  <strong>DameosPOS Kitchen ({LOGGED_IN_AGENT.id})</strong>{" "}
                  &bull; Time-based (TOTP)
                </p>
              </div>
            )}

            <form
              onSubmit={handleActivateAuthenticator}
              className="space-y-3 text-xs"
            >
              {authModalError && (
                <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 rounded-xl p-2.5 text-[11px] flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{authModalError}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Enter 6-Digit Code to Activate
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="e.g. 123456"
                  value={authVerifyCode}
                  onChange={(e) =>
                    setAuthVerifyCode(e.target.value.replace(/\D/g, ""))
                  }
                  className="w-full p-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl font-mono text-center tracking-[0.35em] text-sm focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAuthSetupModalOpen(false)}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-[#2c3b32] rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1e2722] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white rounded-xl text-xs font-semibold transition shadow-xs cursor-pointer"
                >
                  Verify &amp; Activate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <PasswordConfirmModal
        open={Boolean(pendingFactorSave)}
        title="Confirm 2-Step Authentication Change"
        message="Enter your current password to change or disable 2-Step Authentication."
        onCancel={() => setPendingFactorSave(null)}
        onConfirm={async (currentPassword) => {
          const updated = pendingFactorSave;
          setPendingFactorSave(null);
          if (!updated) return;
          setError("");
          setSuccessMsg("");
          try {
            await write("factor/save", { ...updated, currentPassword });
            setSuccessMsg(
              updated.enabled
                ? "2-Step Authentication has been enabled and saved."
                : "2-Step Authentication preferences saved (currently disabled).",
            );
          } catch (e) {
            setError(e.message);
          }
        }}
      />
    </AccountSidebar>
  );
}
