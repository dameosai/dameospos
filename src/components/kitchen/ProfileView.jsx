"use client";
import { agent, write } from "../client";

import { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  User,
  BadgeCheck,
  Terminal,
  ShieldCheck,
  KeyRound,
  Lock,
  Clock,
  Pencil,
  Save,
  X,
  Camera,
  Mail,
  MapPin,
  Home,
  FileText,
  CheckCircle2,
  ArrowUpRight,
  Phone,
  ChevronDown,
  Check,
  Search,
} from "lucide-react";
import AccountSidebar from "./AccountSidebar";
import PasswordConfirmModal from "../auth/PasswordConfirmModal";
import { LOGGED_IN_AGENT, getStoredAgentHistory } from "./ordersStore";

import { COUNTRY_CODES } from "@/components/pos/countryCodes";

const STORAGE_PROFILE_KEY = "DameosPOS_pos_agent_profile";

const DEFAULT_PROFILE = {
  username: "",
  firstName: "",
  lastName: "",
  email: "",
  countryIso: "PK",
  countryCode: "+92",
  mobileNumber: "",
  address: "",
  permanentAddress: "",
  avatar: "/logo/dameosai.png",
};

export default function ProfileView() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [draftProfile, setDraftProfile] = useState(DEFAULT_PROFILE);
  const [pendingAvatarFile, setPendingAvatarFile] = useState(null);
  const [pendingProfilePayload, setPendingProfilePayload] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saveNotice, setSaveNotice] = useState(false);
  const [auditHistory, setAuditHistory] = useState([]);
  const [isCountryMenuOpen, setIsCountryMenuOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const fileInputRef = useRef(null);
  const countryMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        countryMenuRef.current &&
        !countryMenuRef.current.contains(e.target)
      ) {
        setIsCountryMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRY_CODES;
    return COUNTRY_CODES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q),
    );
  }, [countrySearch]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = JSON.stringify(agent);
        if (saved) {
          const parsed = JSON.parse(saved);
          const merged = {
            ...DEFAULT_PROFILE,
            ...parsed,
            username: agent.username || "",
          };
          setProfile(merged);
          setDraftProfile(merged);
        }
      } catch {
        // fallback to default profile
      }

      setAuditHistory(getStoredAgentHistory());
    });

    const handleDataUpdate = () => {
      setAuditHistory(getStoredAgentHistory());
    };
    window.addEventListener("DameosPOS_pos_data_updated", handleDataUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener(
        "DameosPOS_pos_data_updated",
        handleDataUpdate,
      );
    };
  }, []);

  const handleEnableEdit = () => {
    setDraftProfile(profile);
    setPendingAvatarFile(null);
    setUploadError("");
    setSaveNotice(false);
    setIsCountryMenuOpen(false);
    setCountrySearch("");
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftProfile(profile);
    setPendingAvatarFile(null);
    setUploadError("");
    setIsCountryMenuOpen(false);
    setCountrySearch("");
    setIsEditing(false);
  };

  const handleAvatarChange = (e) => {
    if (!isEditing) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setPendingAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftProfile((prev) => ({ ...prev, avatar: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setUploadError("");
    setIsSaving(true);

    const firstName =
      draftProfile.firstName.trim() || DEFAULT_PROFILE.firstName;
    const lastName = draftProfile.lastName.trim() || DEFAULT_PROFILE.lastName;
    let avatarUrl = draftProfile.avatar;

    try {
      if (pendingAvatarFile) {
        const formData = new FormData();
        formData.append("file", pendingAvatarFile);
        formData.append("userId", LOGGED_IN_AGENT.id);
        formData.append("name", `${firstName} ${lastName}`.trim());

        const res = await fetch("/api/profile/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Failed to upload profile image.");
        }
        avatarUrl = data.url;
      }

      const updated = {
        ...draftProfile,
        firstName,
        lastName,
        username: agent.username || "",
        email: draftProfile.email.trim() || DEFAULT_PROFILE.email,
        countryIso: draftProfile.countryIso || DEFAULT_PROFILE.countryIso,
        countryCode: draftProfile.countryCode || DEFAULT_PROFILE.countryCode,
        mobileNumber:
          draftProfile.mobileNumber.trim() || DEFAULT_PROFILE.mobileNumber,
        address: draftProfile.address.trim(),
        permanentAddress: draftProfile.permanentAddress.trim(),
        avatar: avatarUrl,
      };
      const emailChanged = Boolean(profile.email && updated.email.toLowerCase() !== profile.email.toLowerCase());
      const mobileChanged = Boolean(
        profile.mobileNumber &&
          (updated.mobileNumber !== profile.mobileNumber || updated.countryCode !== profile.countryCode),
      );
      if (emailChanged || mobileChanged) {
        setPendingProfilePayload(updated);
        setIsSaving(false);
        return;
      }
      await write("profile", updated);
      setProfile(updated);
      setDraftProfile(updated);
      setPendingAvatarFile(null);
      setIsCountryMenuOpen(false);
      setCountrySearch("");
      setIsEditing(false);
      setSaveNotice(true);

      setTimeout(() => setSaveNotice(false), 3500);
    } catch (err) {
      setUploadError(err?.message || "Failed to save profile image.");
    } finally {
      setIsSaving(false);
    }
  };

  const displayed = isEditing ? draftProfile : profile;
  const fullName = `${displayed.firstName} ${displayed.lastName}`.trim();
  const cookingCount = auditHistory.filter(
    (item) => item.newStatus === "Cooking",
  ).length;
  const completedCount = auditHistory.filter(
    (item) =>
      item.newStatus === "Completed" || (!item.newStatus && !item.isCancelled),
  ).length;

  return (
    <AccountSidebar containerClassName="w-full">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#254d38] dark:bg-[#27533c] text-white flex items-center justify-center shadow-xs">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Agent Profile
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Active Kitchen operator identity, session audit history, and
              personal details
            </p>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border self-start sm:self-auto ${
            isEditing
              ? "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50"
              : "bg-emerald-50 dark:bg-emerald-950/30 text-[#254d38] dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50"
          }`}
        >
          {isEditing ? (
            <>
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Mode Unlocked</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Profile Locked</span>
            </>
          )}
        </div>
      </div>

      {/* Save Confirmation Banner */}
      {saveNotice && (
        <div className="mb-5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            Profile details and photo saved. All fields are now locked.
          </span>
        </div>
      )}

      {/* 2-Column Layout: Left (Profile Image & Details) & Right (Personal Details Form) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT DIV: Profile Image & Details */}
        <div className="lg:col-span-5">
          {/* Profile Image & Identity Card */}
          <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl shadow-sm overflow-hidden transition-colors">
            <div className="p-6 bg-[#f0f7f3] dark:bg-[#192b21] border-b border-[#254d38]/15 dark:border-emerald-700/30 flex flex-col items-center text-center">
              <div className="relative group">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-[#254d38] dark:border-emerald-500 p-0.5 bg-white dark:bg-[#161d19] shadow-sm">
                  <Image
                    src={displayed.avatar}
                    alt={fullName}
                    width={96}
                    height={96}
                    unoptimized
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>

                {isEditing && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Update Profile Image"
                      className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#192b21] transition cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {isEditing && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 text-[11px] font-bold text-[#254d38] dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Change Profile Photo
                </button>
              )}

              <div className="mt-3 flex items-center justify-center gap-1.5">
                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
                  {fullName}
                </h2>
                <BadgeCheck className="w-5 h-5 text-[#254d38] dark:text-emerald-400 shrink-0" />
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 font-medium mt-0.5">
                {LOGGED_IN_AGENT.role} &bull; {LOGGED_IN_AGENT.shift}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                <span className="bg-white dark:bg-[#161d19] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/30 dark:border-emerald-600/30 font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  ID: {LOGGED_IN_AGENT.id}
                </span>
                <span className="bg-white/80 dark:bg-[#161d19]/80 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-[#27352d] font-mono text-[11px] px-2.5 py-1 rounded-lg">
                  @{agent.username || ""}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span>Shift Timing</span>
                </span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {LOGGED_IN_AGENT.shiftTime}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span>Email</span>
                </span>
                <span className="font-semibold text-gray-900 dark:text-gray-100 truncate max-w-47.5">
                  {displayed.email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  <span>Mobile</span>
                </span>
                <span className="font-semibold font-mono text-gray-900 dark:text-gray-100 truncate max-w-47.5">
                  {displayed.countryCode} {displayed.mobileNumber}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT DIV: Personal Details Form (Disabled by default, Edit Icon unlocks except Username) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-sm transition-colors">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-[#27352d]">
            <div>
              <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                Personal Details
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {isEditing
                  ? "Update your personal details and save to lock your profile."
                  : "Details are locked. Click the edit icon to make changes."}
              </p>
            </div>

            {!isEditing ? (
              <button
                type="button"
                onClick={handleEnableEdit}
                title="Edit Personal Details"
                aria-label="Edit Personal Details"
                className="w-9 h-9 rounded-xl bg-[#f0f7f3] dark:bg-[#1e2722] hover:bg-[#254d38] dark:hover:bg-[#27533c] text-[#254d38] dark:text-emerald-400 hover:text-white border border-[#254d38]/20 dark:border-[#2c3b32] flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <Pencil className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancelEdit}
                title="Cancel Editing"
                aria-label="Cancel Editing"
                className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-[#1e2722] hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 border border-gray-200 dark:border-[#2c3b32] flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            {/* First Name & Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  disabled={!isEditing}
                  value={displayed.firstName}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  disabled={!isEditing}
                  value={displayed.lastName}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      lastName: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition"
                />
              </div>
            </div>

            {/* Username (Always Disabled — Admin Only) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-gray-400" />
                  <span>Username</span>
                </label>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 dark:bg-[#1e2722] text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-[#2c3b32]">
                  <Lock className="w-2.5 h-2.5" />
                  Admin Only
                </span>
              </div>
              <input
                type="text"
                disabled
                readOnly
                value={displayed.username}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-gray-100 dark:bg-[#141a17] border border-gray-200 dark:border-[#27352d] text-gray-500 dark:text-gray-400 rounded-xl cursor-not-allowed"
              />
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                Username cannot be edited by the agent. Only an administrator
                can update this.
              </p>
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                <span>Email</span>
              </label>
              <input
                type="email"
                required
                disabled={!isEditing}
                value={displayed.email}
                onChange={(e) =>
                  setDraftProfile((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition"
              />
            </div>

            {/* Mobile Number with Dynamic Country Code Dropdown */}
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                <span>Mobile Number</span>
              </label>
              <div className="flex gap-2.5">
                <div className="relative shrink-0" ref={countryMenuRef}>
                  <button
                    type="button"
                    disabled={!isEditing}
                    onClick={() => {
                      if (!isEditing) return;
                      setIsCountryMenuOpen((prev) => !prev);
                    }}
                    aria-label="Select country code"
                    className={`h-full min-w-28 flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold bg-[#fbfbfa] dark:bg-[#1e2722] border rounded-xl transition ${
                      !isEditing
                        ? "border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white opacity-70 cursor-not-allowed"
                        : isCountryMenuOpen
                          ? "border-[#254d38] dark:border-emerald-500 ring-2 ring-[#254d38]/15 dark:ring-emerald-500/20 text-gray-900 dark:text-white cursor-pointer"
                          : "border-gray-200 dark:border-[#2c3b32] hover:border-gray-300 dark:hover:border-[#3a4d42] text-gray-900 dark:text-white cursor-pointer"
                    }`}
                  >
                    <span className="font-mono">
                      {displayed.countryIso} {displayed.countryCode}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                        isCountryMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isCountryMenuOpen && isEditing && (
                    <div className="absolute left-0 mt-1.5 w-72 bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-2xl shadow-2xl z-40 overflow-hidden">
                      <div className="p-2 border-b border-gray-100 dark:border-[#222d27] bg-gray-50/70 dark:bg-[#1a221e]">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder={`Search ${COUNTRY_CODES.length} countries or +code...`}
                            className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                          />
                        </div>
                      </div>
                      <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
                        {filteredCountries.length === 0 ? (
                          <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center py-4">
                            No country found.
                          </p>
                        ) : (
                          filteredCountries.map((c) => {
                            const isSelected =
                              displayed.countryIso === c.iso &&
                              displayed.countryCode === c.dialCode;
                            return (
                              <button
                                key={`${c.iso}-${c.dialCode}`}
                                type="button"
                                onClick={() => {
                                  setDraftProfile((prev) => ({
                                    ...prev,
                                    countryIso: c.iso,
                                    countryCode: c.dialCode,
                                  }));
                                  setIsCountryMenuOpen(false);
                                  setCountrySearch("");
                                }}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition cursor-pointer text-left ${
                                  isSelected
                                    ? "bg-[#254d38]/10 dark:bg-emerald-500/15 text-[#254d38] dark:text-emerald-400 font-bold"
                                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                                }`}
                              >
                                <span className="truncate">
                                  <span className="font-mono text-[11px] opacity-70 mr-1.5">
                                    {c.iso}
                                  </span>
                                  {c.name}
                                </span>
                                <span className="flex items-center gap-1.5 font-mono text-[11px] shrink-0">
                                  <span>{c.dialCode}</span>
                                  {isSelected && (
                                    <Check className="w-3.5 h-3.5" />
                                  )}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  disabled={!isEditing}
                  placeholder="3001234567"
                  value={displayed.mobileNumber}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      mobileNumber: e.target.value.replace(/[^\d\s-]/g, ""),
                    }))
                  }
                  className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span>Address</span>
              </label>
              <input
                type="text"
                required
                disabled={!isEditing}
                value={displayed.address}
                onChange={(e) =>
                  setDraftProfile((prev) => ({
                    ...prev,
                    address: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition"
              />
            </div>

            {/* Permanent Address */}
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-gray-400" />
                <span>Permanent Address</span>
              </label>
              <input
                type="text"
                required
                disabled={!isEditing}
                value={displayed.permanentAddress}
                onChange={(e) =>
                  setDraftProfile((prev) => ({
                    ...prev,
                    permanentAddress: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition"
              />
            </div>

            {/* Save / Cancel Actions (Only visible when editing) */}
            {uploadError && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                {uploadError}
              </p>
            )}
            {isEditing && (
              <div className="pt-3 border-t border-gray-100 dark:border-[#27352d] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleCancelEdit}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#27352d] disabled:opacity-60 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348] disabled:opacity-60 shadow-xs transition cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? "Saving..." : "Save Profile"}</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* 3RD CARD (Full Length): Session, Terminal & Audit History */}
      <div className="mt-6 bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-sm space-y-4 transition-colors">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-[#27352d]">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
              Session, Terminal & Audit History
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Live terminal session status and recent non-deletable order audit
              records
            </p>
          </div>
          <Link
            href="/kitchen/history"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#254d38] dark:text-emerald-400 hover:underline shrink-0"
          >
            <span>View Full History</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {/* Terminal & Session Info */}
          <div className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] rounded-2xl divide-y divide-gray-100 dark:divide-[#27352d] text-xs">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                <span>Assigned Terminal</span>
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Kitchen Terminal 01
              </span>
            </div>

            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Session Status</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Active & Verified
              </span>
            </div>

            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                <span>Audit Records</span>
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {cookingCount} Cooking &bull; {completedCount} Completed
              </span>
            </div>
          </div>

          {/* Recent Terminal Audit Logs */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-gray-500 dark:text-gray-400">
              Recent Terminal Audit Logs
            </p>
            <div className="space-y-2">
              {auditHistory.slice(0, 3).map((item) => {
                const statusLabel =
                  item.newStatus ||
                  (item.isCancelled ? "Cancelled" : "Completed");
                const isCookingLog = statusLabel === "Cooking";
                const isCancelledLog = statusLabel === "Cancelled";
                return (
                  <div
                    key={item.logId || `${item.orderId}-${item.time}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-100 dark:border-[#27352d] text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[#254d38] dark:text-emerald-400 block">
                        Order ID : {item.orderId}
                      </span>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">
                        {item.tableNumber}
                        {item.posAgentName
                          ? ` • ${item.posAgentName}`
                          : ""}{" "}
                        &bull; {item.date} &bull; {item.time}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0 ${
                        isCancelledLog
                          ? "bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300"
                          : isCookingLog
                            ? "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300"
                            : "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {item.previousStatus
                        ? `${item.previousStatus} → ${statusLabel}`
                        : statusLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <PasswordConfirmModal
        open={Boolean(pendingProfilePayload)}
        title="Confirm Contact Change"
        message="Enter your current password to confirm your email or mobile number change."
        onCancel={() => setPendingProfilePayload(null)}
        onConfirm={async (currentPassword) => {
          const updated = pendingProfilePayload;
          setPendingProfilePayload(null);
          if (!updated) return;
          setIsSaving(true);
          setUploadError("");
          try {
            await write("profile", { ...updated, currentPassword });
            setProfile(updated);
            setDraftProfile(updated);
            setPendingAvatarFile(null);
            setIsCountryMenuOpen(false);
            setCountrySearch("");
            setIsEditing(false);
            setSaveNotice(true);
            setTimeout(() => setSaveNotice(false), 3500);
          } catch (err) {
            setUploadError(err?.message || "Failed to save profile.");
          } finally {
            setIsSaving(false);
          }
        }}
      />
    </AccountSidebar>
  );
}
