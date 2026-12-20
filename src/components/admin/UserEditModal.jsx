"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import {
  X,
  Camera,
  Save,
  User,
  UserPlus,
  KeyRound,
  Mail,
  Phone,
  MapPin,
  Home,
  Briefcase,
  Clock,
  ChevronDown,
  Search,
  Check,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
} from "lucide-react";
import { request } from "@/components/client";
import { COUNTRY_CODES } from "@/components/pos/countryCodes";
import { EMPLOYEE_ROLES, ACCOUNT_USER_ROLES } from "./usersStore";

const DEFAULT_AVATAR_URL =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80";

export default function UserEditModal({
  isOpen,
  mode = "edit",
  accountType = "employee",
  user,
  existingUsers = [],
  onClose,
  onSave,
}) {
  const isCreate = mode === "create";
  const isAccountUser = accountType === "user";
  const takenRoles = useMemo(() => {
    if (isAccountUser) return new Set();
    return new Set(
      (existingUsers || [])
        .filter((u) => (isCreate ? true : u.userId !== user?.userId))
        .map((u) => u.role)
        .filter(Boolean),
    );
  }, [existingUsers, isAccountUser, isCreate, user?.userId]);
  const roleOptions = useMemo(() => {
    if (isAccountUser) return ACCOUNT_USER_ROLES;
    return EMPLOYEE_ROLES.filter(
      (opt) => !takenRoles.has(opt.role) || (!isCreate && opt.role === user?.role),
    );
  }, [isAccountUser, takenRoles, isCreate, user?.role]);
  const defaultRoleMeta = roleOptions[0] || (isAccountUser ? ACCOUNT_USER_ROLES[0] : EMPLOYEE_ROLES[0]);

  const [form, setForm] = useState(() => ({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    username: user?.username || "",
    role: isAccountUser
      ? ACCOUNT_USER_ROLES[0].role
      : user?.role || defaultRoleMeta.role,
    department: isAccountUser
      ? ACCOUNT_USER_ROLES[0].department
      : user?.department || defaultRoleMeta.department,
    terminal: isAccountUser
      ? ACCOUNT_USER_ROLES[0].terminal
      : user?.terminal || defaultRoleMeta.terminal,
    shift: isAccountUser
      ? ACCOUNT_USER_ROLES[0].shift
      : user?.shift || defaultRoleMeta.shift,
    shiftTime: isAccountUser
      ? ACCOUNT_USER_ROLES[0].shiftTime
      : user?.shiftTime || defaultRoleMeta.shiftTime,
    email: user?.email || "",
    countryIso: user?.countryIso || "PK",
    countryCode: user?.countryCode || "+92",
    mobileNumber: user?.mobileNumber || "",
    address: user?.address || "",
    permanentAddress: user?.permanentAddress || "",
    avatar: user?.avatar || DEFAULT_AVATAR_URL,
  }));
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pendingAvatarFile, setPendingAvatarFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [currentUserId, setCurrentUserId] = useState(user?.userId || "");
  const [regeneratingId, setRegeneratingId] = useState(false);

  const handleRegenerateId = async () => {
    if (isCreate || !currentUserId || currentUserId === "ADM-001" || regeneratingId) return;
    setError("");
    setRegeneratingId(true);
    try {
      const res = await request("admin/accounts", {
        action: "regenerateId",
        userId: currentUserId,
      });
      if (res?.user?.userId || res?.user?.id) {
        setCurrentUserId(res.user.userId || res.user.id);
        window.dispatchEvent(new Event("DameosPOS_admin_users_updated"));
      }
    } catch (err) {
      setError(err.message || "Could not regenerate ID.");
    } finally {
      setRegeneratingId(false);
    }
  };
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");

  const fileInputRef = useRef(null);
  const countryMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        countryMenuRef.current &&
        !countryMenuRef.current.contains(e.target)
      ) {
        setIsCountryOpen(false);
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

  if (!isOpen || (!isCreate && !user)) return null;

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setPendingAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, avatar: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRoleChange = (nextRole) => {
    const meta = roleOptions.find((r) => r.role === nextRole);
    setForm((prev) => ({
      ...prev,
      role: nextRole,
      department: meta?.department || prev.department,
      terminal: meta?.terminal || prev.terminal,
      shift: meta?.shift || prev.shift,
      shiftTime: meta?.shiftTime || prev.shiftTime,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const username = form.username.trim().replace(/^@+/, "");

    if (!firstName || !lastName || !username) {
      setError("First name, last name, and username are required.");
      setIsSaving(false);
      return;
    }

    const hasPasswordInput = password.length > 0 || confirmPassword.length > 0;
    if (isCreate && !password) {
      setError("Password is required when creating a new profile.");
      setIsSaving(false);
      return;
    }
    if (
      (isCreate || hasPasswordInput) &&
      (password.trim().length < 8 || password.trim().length > 12)
    ) {
      setError("Password must be between 8 and 12 characters.");
      setIsSaving(false);
      return;
    }
    if ((isCreate || hasPasswordInput) && password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      setIsSaving(false);
      return;
    }

    let avatarUrl = form.avatar;

    try {
      if (pendingAvatarFile) {
        const formData = new FormData();
        formData.append("file", pendingAvatarFile);
        formData.append("userId", user?.userId || "NEW");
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

      const payload = {
        ...form,
        firstName,
        lastName,
        username,
        email: form.email.trim(),
        mobileNumber: form.mobileNumber.trim(),
        address: form.address.trim(),
        permanentAddress: form.permanentAddress.trim(),
        shiftTime: form.shiftTime.trim(),
        avatar: avatarUrl,
      };
      if (password) {
        payload.password = password;
      }

      if (isCreate) {
        await onSave(payload);
      } else {
        await onSave(currentUserId || user.userId, payload);
      }
    } catch (err) {
      setError(err?.message || "Failed to save profile changes.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-3xl max-w-2xl w-full max-h-[90vh] shadow-2xl overflow-hidden flex flex-col transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center">
              {isCreate ? (
                <UserPlus className="w-4 h-4" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                {isCreate
                  ? isAccountUser
                    ? "Create User Account"
                    : "Create New Employee"
                  : isAccountUser
                    ? "Edit User Account"
                    : "Edit Employee Profile"}
              </h2>
              <div className="flex items-center gap-2 text-[11px] font-mono text-gray-500 dark:text-gray-400">
                <span>
                  {isCreate
                    ? `Role: ${form.role} • @${form.username || "username"}`
                    : `ID: ${currentUserId} • @${form.username || user.username}`}
                </span>
                {!isCreate && currentUserId && currentUserId !== "ADM-001" && (
                  <button
                    type="button"
                    onClick={handleRegenerateId}
                    disabled={regeneratingId}
                    title="Generate new random DPOS-XXXX ID"
                    aria-label="Regenerate employee ID"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-300 border border-[#254d38]/15 dark:border-emerald-700/30 font-sans font-semibold text-[10px] hover:bg-[#e1efe7] dark:hover:bg-[#22392c] transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${regeneratingId ? "animate-spin" : ""}`} />
                    <span>{regeneratingId ? "Updating..." : "New ID"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isCreate ? "Close create modal" : "Close edit modal"}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto admin-slim-scrollbar p-6 space-y-4"
        >
          {/* Avatar Banner */}
          <div className="p-4 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/15 dark:border-emerald-700/30 flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#254d38] dark:border-emerald-500 bg-white dark:bg-[#161d19]">
                <Image
                  src={form.avatar}
                  alt={`${form.firstName} ${form.lastName}`.trim() || "User"}
                  width={64}
                  height={64}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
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
                title="Change Profile Photo"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#192b21] transition cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                {`${form.firstName} ${form.lastName}`.trim() ||
                  user?.name ||
                  (isAccountUser ? "New User" : "New Employee")}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                {isAccountUser
                  ? "User Role • Customer Account"
                  : `${form.role} • ${form.department}`}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1.5 text-[11px] font-bold text-[#254d38] dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Upload New Profile Photo
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* First Name & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                First Name
              </label>
              <input
                type="text"
                required
                value={form.firstName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, firstName: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Last Name
              </label>
              <input
                type="text"
                required
                value={form.lastName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, lastName: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>
          </div>

          {isAccountUser ? (
            <>
              {/* Username */}
              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-gray-400" />
                  <span>Username</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, username: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
              </div>

              {/* Locked User Role & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                    <span>Role</span>
                  </label>
                  <div className="w-full px-3.5 py-2.5 text-sm bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 text-[#254d38] dark:text-emerald-300 rounded-xl flex items-center justify-between">
                    <span className="font-bold">User</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white/80 dark:bg-[#161d19] border border-[#254d38]/15 dark:border-emerald-700/30">
                      User Role Only
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span>Email</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Username & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-gray-400" />
                    <span>Username</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, username: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                    <span>Role (Admin / POS / Kitchen)</span>
                  </label>
                  <div className="relative">
                    <select
                      value={form.role}
                      onChange={(e) => handleRoleChange(e.target.value)}
                      className="w-full appearance-none pl-3.5 pr-8 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 cursor-pointer"
                    >
                      {roleOptions.map((item) => (
                        <option
                          key={item.role}
                          value={item.role}
                          className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100"
                        >
                          {item.role} ({item.department})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Shift Timing & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>Shift Timing</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.shiftTime}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        shiftTime: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span>Email</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                  />
                </div>
              </div>
            </>
          )}

          {/* Mobile Number with Searchable Country Code Dropdown */}
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-gray-400" />
              <span>Mobile Number</span>
            </label>
            <div className="flex gap-2.5">
              <div className="relative shrink-0" ref={countryMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsCountryOpen((prev) => !prev)}
                  className="h-full min-w-28 flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl cursor-pointer"
                >
                  <span className="font-mono">
                    {form.countryIso} {form.countryCode}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                      isCountryOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCountryOpen && (
                  <div className="absolute left-0 mt-1.5 w-72 bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="p-2 border-b border-gray-100 dark:border-[#222d27] bg-gray-50/70 dark:bg-[#1a221e]">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder={`Search ${COUNTRY_CODES.length} countries...`}
                          className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:border-[#254d38]"
                        />
                      </div>
                    </div>
                    <div className="max-h-48 overflow-y-auto admin-slim-scrollbar p-1.5 space-y-0.5">
                      {filteredCountries.length === 0 ? (
                        <p className="text-[11px] text-gray-400 text-center py-4">
                          No country found.
                        </p>
                      ) : (
                        filteredCountries.map((c) => {
                          const isSelected =
                            form.countryIso === c.iso &&
                            form.countryCode === c.dialCode;
                          return (
                            <button
                              key={`${c.iso}-${c.dialCode}`}
                              type="button"
                              onClick={() => {
                                setForm((prev) => ({
                                  ...prev,
                                  countryIso: c.iso,
                                  countryCode: c.dialCode,
                                }));
                                setIsCountryOpen(false);
                                setCountrySearch("");
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition cursor-pointer text-left ${
                                isSelected
                                  ? "bg-[#f0f7f3] dark:bg-emerald-500/15 text-[#254d38] dark:text-emerald-400 font-bold"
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
                required={!isCreate}
                value={form.mobileNumber}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    mobileNumber: e.target.value.replace(/[^\d\s-]/g, ""),
                  }))
                }
                className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Address & Permanent Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span>Address</span>
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-gray-400" />
                <span>Permanent Address</span>
              </label>
              <input
                type="text"
                value={form.permanentAddress}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    permanentAddress: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100 dark:border-[#27352d]">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gray-400" />
                <span>
                  {isCreate ? "Password *" : "New Password (optional)"}
                </span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required={isCreate}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isCreate
                      ? "Minimum 6 characters"
                      : "Leave blank to keep current"
                  }
                  autoComplete="new-password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gray-400" />
                <span>
                  {isCreate ? "Confirm Password *" : "Confirm New Password"}
                </span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required={isCreate}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={
                    isCreate ? "Re-enter password" : "Re-enter new password"
                  }
                  autoComplete="new-password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-gray-100 dark:border-[#27352d] flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#27352d] disabled:opacity-60 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348] disabled:opacity-60 shadow-xs transition cursor-pointer"
            >
              {isCreate ? (
                <UserPlus className="w-3.5 h-3.5" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>
                {isSaving
                  ? isCreate
                    ? "Creating..."
                    : "Saving..."
                  : isCreate
                    ? "Create Profile"
                    : "Save Changes"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
