"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Pencil,
  Trash2,
  Ban,
  CheckCircle2,
  AlertCircle,
  Users,
  Briefcase,
  UserPlus,
  ShieldCheck,
  ShieldOff,
  X,
} from "lucide-react";
import AdminLayout from "./AdminLayout";
import UserEditModal from "./UserEditModal";
import UserDeleteModal from "./UserDeleteModal";
import UserDisableModal from "./UserDisableModal";
import { agent } from "../client";
import {
  INITIAL_EMPLOYEES,
  INITIAL_ACCOUNT_USERS,
  USERS_UPDATED_EVENT,
  getStoredUsers,
  createStoredUser,
  updateStoredUser,
  deleteStoredUser,
  toggleDisableStoredUser,
} from "./usersStore";

const DIRECTORY_CONFIG = {
  employee: {
    accountType: "employee",
    title: "Employees Management",
    subtitle:
      "Manage Admin, POS, and Kitchen employee profiles, roles, and terminal access",
    searchPlaceholder: "Search by ID, name, username, or role... (Ctrl+/)",
    cardTitle: "Employees Directory",
    idColumnHeader: "Employee ID",
    createButtonLabel: "Create New Employee",
    emptyTitle: "No employee profiles match your current filter.",
    filters: ["All", "Active", "Disabled", "Admin", "POS", "Kitchen"],
    initialSeed: INITIAL_EMPLOYEES,
    isMember: (u) => u.department !== "User" && u.role !== "User",
  },
  user: {
    accountType: "user",
    title: "User Management",
    subtitle: "Manage registered user accounts with User role access",
    searchPlaceholder: "Search by ID, name, username, or email... (Ctrl+/)",
    cardTitle: "User Accounts Directory",
    idColumnHeader: "User ID",
    createButtonLabel: "Create New Profile",
    emptyTitle: "No user accounts match your current filter.",
    filters: ["All", "Active", "Disabled"],
    initialSeed: INITIAL_ACCOUNT_USERS,
    isMember: (u) => u.department === "User" || u.role === "User",
  },
};

function getRoleBadgeClass(department) {
  if (department === "Admin" || department === "User") {
    return "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border-[#254d38]/20 dark:border-emerald-700/30";
  }
  if (department === "Kitchen") {
    return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/40";
  }
  return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/40";
}

/**
 * Shared directory table and CRUD modal controller used by EmployeesView ("employee")
 * and UsersView ("user").
 */
export default function AccountDirectoryView({ variant = "employee" }) {
  const config = DIRECTORY_CONFIG[variant] || DIRECTORY_CONFIG.employee;
  const HeaderIcon = variant === "user" ? Users : Briefcase;

  const [users, setUsers] = useState(config.initialSeed);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [disablingUser, setDisablingUser] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const syncUsers = () => {
      if (!cancelled) {
        setUsers(getStoredUsers());
      }
    };

    Promise.resolve().then(syncUsers);

    window.addEventListener(USERS_UPDATED_EVENT, syncUsers);
    window.addEventListener("DameosPOS_pos_data_updated", syncUsers);
    window.addEventListener("storage", syncUsers);

    return () => {
      cancelled = true;
      window.removeEventListener(USERS_UPDATED_EVENT, syncUsers);
      window.removeEventListener("DameosPOS_pos_data_updated", syncUsers);
      window.removeEventListener("storage", syncUsers);
    };
  }, []);

  const showNotice = (type, message) => {
    setNotice({ type, message });
    setTimeout(() => {
      setNotice((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const handleCreate = async (newFields) => {
    const payload =
      variant === "user"
        ? { ...newFields, role: "User", department: "User" }
        : newFields;
    const created = await createStoredUser(payload);
    setUsers(getStoredUsers());
    setIsCreateOpen(false);
    if (created) {
      showNotice(
        "success",
        `${created.name} (${created.userId}) created with ${created.role} access.`,
      );
    }
  };

  const handleSaveEdit = async (userId, updatedFields) => {
    const payload =
      variant === "user"
        ? { ...updatedFields, role: "User", department: "User" }
        : updatedFields;
    const saved = await updateStoredUser(userId, payload);
    setUsers(getStoredUsers());
    setEditingUser(null);
    if (saved) {
      showNotice(
        "success",
        `${saved.name} (${saved.userId}) profile updated successfully.`,
      );
    }
  };

  const handleConfirmDelete = async (userId) => {
    const target = users.find((u) => u.userId === userId);
    try {
      await deleteStoredUser(userId);
    } catch (e) {
      showNotice("danger", e.message);
      return;
    }
    setUsers(getStoredUsers());
    setDeletingUser(null);
    if (target) {
      showNotice(
        "danger",
        `${target.name} (${target.userId}) profile has been deleted.`,
      );
    }
  };

  const handleConfirmDisable = async (userId) => {
    const updated = await toggleDisableStoredUser(userId).catch((e) =>
      showNotice("danger", e.message),
    );
    setUsers(getStoredUsers());
    setDisablingUser(null);
    if (updated) {
      if (updated.status === "Disabled") {
        showNotice(
          "warning",
          `${updated.name} (${updated.userId}) has been disabled and can no longer sign in.`,
        );
      } else {
        showNotice(
          "success",
          `${updated.name} (${updated.userId}) has been re-enabled and can now sign in.`,
        );
      }
    }
  };

  const scopedUsers = useMemo(
    () => users.filter((u) => config.isMember(u)),
    [users, config],
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return scopedUsers.filter((user) => {
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Active" && user.status !== "Disabled") ||
        (activeFilter === "Disabled" && user.status === "Disabled") ||
        user.department === activeFilter;

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        (user.userId || "").toLowerCase().includes(q) ||
        (user.name || "").toLowerCase().includes(q) ||
        (user.username || "").toLowerCase().includes(q) ||
        (user.email || "").toLowerCase().includes(q) ||
        (user.role || "").toLowerCase().includes(q) ||
        (user.department || "").toLowerCase().includes(q)
      );
    });
  }, [scopedUsers, activeFilter, searchQuery]);

  const activeCount = scopedUsers.filter((u) => u.status !== "Disabled").length;
  const disabledCount = scopedUsers.filter(
    (u) => u.status === "Disabled",
  ).length;

  return (
    <AdminLayout
      title={config.title}
      subtitle={config.subtitle}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder={config.searchPlaceholder}
    >
      <div className="space-y-5">
        {/* Feedback Notice */}
        {notice && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold border flex items-center justify-between gap-3 ${
              notice.type === "danger"
                ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300"
                : notice.type === "warning"
                  ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300"
                  : "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-[#254d38] dark:text-emerald-300"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {notice.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Directory Card */}
        <section className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl shadow-xs overflow-hidden transition-colors">
          {/* Card Header */}
          <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/15 dark:border-emerald-700/30 flex items-center justify-center shrink-0">
                <HeaderIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight">
                  {config.cardTitle}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {filteredUsers.length} shown &bull; {activeCount} Active
                  &bull; {disabledCount} Disabled
                </p>
              </div>
            </div>

            {/* Filter Pills + Create Button */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {config.filters.map((filter) => {
                  const active = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                          : "bg-[#f4f7f5] dark:bg-[#1e2722] text-gray-700 dark:text-gray-300 hover:bg-[#e8efe9] dark:hover:bg-[#25322b]"
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348] shadow-xs transition cursor-pointer shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{config.createButtonLabel}</span>
              </button>
            </div>
          </div>

          {/* Table */}
          {filteredUsers.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {config.emptyTitle}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Clear the search box or switch back to &quot;All&quot; to view
                all accounts.
              </p>
              {(searchQuery || activeFilter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveFilter("All");
                  }}
                  className="mt-2 inline-flex items-center px-4 py-1.5 rounded-xl bg-[#254d38] dark:bg-[#27533c] text-white text-xs font-semibold hover:bg-[#1c3c2b] transition cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto admin-slim-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-[#f0f5f2] dark:bg-[#1b241f] shadow-[0_1px_0_0_rgba(209,213,219,1)] dark:shadow-[0_1px_0_0_rgba(39,53,45,1)]">
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                    <th className="px-6 py-3.5">{config.idColumnHeader}</th>
                    <th className="px-6 py-3.5">Profile</th>
                    <th className="px-6 py-3.5">Name</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-[#27352d] text-xs">
                  {filteredUsers.map((user) => {
                    const isDisabled = user.status === "Disabled";
                    const isCurrentAdmin =
                      user.userId === agent.id || user.userId === agent.userId;

                    return (
                      <tr
                        key={user.userId}
                        className={`transition-colors ${
                          isDisabled
                            ? "bg-red-50/35 dark:bg-red-950/10 hover:bg-red-50/60 dark:hover:bg-red-950/20"
                            : "hover:bg-[#f4f7f5] dark:hover:bg-[#1b241f]"
                        }`}
                      >
                        {/* User / Employee ID */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-mono font-bold text-[#254d38] dark:text-emerald-400 bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 px-2.5 py-1 rounded-lg">
                            {user.userId}
                          </span>
                        </td>

                        {/* Profile (Avatar + Username + Active/Disabled Status) */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl overflow-hidden border shrink-0 bg-white dark:bg-[#161d19] ${
                                isDisabled
                                  ? "border-red-300 dark:border-red-800 grayscale opacity-65"
                                  : "border-gray-200 dark:border-[#27352d]"
                              }`}
                            >
                              <Image
                                src={user.avatar}
                                alt={user.name}
                                width={40}
                                height={40}
                                unoptimized
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="block font-mono font-semibold text-gray-800 dark:text-gray-200">
                                @{user.username}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 border ${
                                  isDisabled
                                    ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50"
                                    : "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border-[#254d38]/20 dark:border-emerald-700/30"
                                }`}
                              >
                                {isDisabled ? (
                                  <ShieldOff className="w-2.5 h-2.5" />
                                ) : (
                                  <ShieldCheck className="w-2.5 h-2.5" />
                                )}
                                <span>
                                  {isDisabled ? "Disabled" : "Active"}
                                </span>
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Name */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p
                            className={`font-bold text-sm ${
                              isDisabled
                                ? "text-gray-500 dark:text-gray-400 line-through"
                                : "text-gray-900 dark:text-white"
                            }`}
                          >
                            {user.name}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                            {user.email}
                            {user.mobileNumber
                              ? ` • ${user.countryCode} ${user.mobileNumber}`
                              : ""}
                          </p>
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${getRoleBadgeClass(
                              user.department,
                            )}`}
                          >
                            {user.role}
                          </span>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                            {variant === "user"
                              ? user.terminal || "Customer Account"
                              : `${user.terminal} • ${user.shiftTime}`}
                          </p>
                        </td>

                        {/* Actions: Edit Icon, Delete Icon, Disable Icon */}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingUser(user)}
                              title="Edit Profile"
                              aria-label={`Edit ${user.name}`}
                              className="w-8 h-8 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] hover:bg-[#254d38] dark:hover:bg-[#27533c] text-[#254d38] dark:text-emerald-400 hover:text-white border border-[#254d38]/20 dark:border-emerald-700/30 flex items-center justify-center transition cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {!isCurrentAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setDeletingUser(user)}
                                  title="Delete Profile"
                                  aria-label={`Delete ${user.name}`}
                                  className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-600 dark:hover:bg-red-600 text-red-600 dark:text-red-400 hover:text-white border border-red-200/80 dark:border-red-900/50 flex items-center justify-center transition cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setDisablingUser(user)}
                                  title={
                                    isDisabled
                                      ? "Enable Profile"
                                      : "Disable Profile"
                                  }
                                  aria-label={
                                    isDisabled
                                      ? `Enable ${user.name}`
                                      : `Disable ${user.name}`
                                  }
                                  className={`w-8 h-8 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                                    isDisabled
                                      ? "bg-amber-500 text-white border-amber-500 hover:bg-amber-600"
                                      : "bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-500 text-amber-700 dark:text-amber-300 hover:text-white border-amber-200/80 dark:border-amber-800/50"
                                  }`}
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Create Modal */}
      {isCreateOpen && (
        <UserEditModal
          key={`create-new-${variant}`}
          isOpen
          mode="create"
          accountType={config.accountType}
          existingUsers={users}
          onClose={() => setIsCreateOpen(false)}
          onSave={handleCreate}
        />
      )}

      {/* Edit Modal */}
      {editingUser && (
        <UserEditModal
          key={editingUser.userId}
          isOpen
          mode="edit"
          accountType={config.accountType}
          user={editingUser}
          existingUsers={users}
          onClose={() => setEditingUser(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingUser && (
        <UserDeleteModal
          key={deletingUser.userId}
          isOpen
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {/* Disable / Enable Confirmation Modal */}
      {disablingUser && (
        <UserDisableModal
          key={disablingUser.userId}
          isOpen
          user={disablingUser}
          onClose={() => setDisablingUser(null)}
          onConfirm={handleConfirmDisable}
        />
      )}
    </AdminLayout>
  );
}
