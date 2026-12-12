"use client";

export const USERS_STORAGE_KEY = "DameosPOS_admin_users";
export const USERS_UPDATED_EVENT = "DameosPOS_admin_users_updated";
const POS_PROFILE_STORAGE_KEY = "DameosPOS_pos_agent_profile";

export const EMPLOYEE_ROLES = [
  {
    role: "Admin",
    department: "Admin",
    terminal: "Admin Console (Full Access)",
    shift: "Morning Shift",
    shiftTime: "08:00 AM – 04:00 PM",
  },
  {
    role: "Terminal 01 Lead",
    department: "POS",
    terminal: "Terminal 01 (Main Floor)",
    shift: "Morning Shift",
    shiftTime: "08:00 AM – 04:00 PM",
  },
  {
    role: "Head Kitchen Chef — KDS 01",
    department: "Kitchen",
    terminal: "KDS 01 (Main Kitchen)",
    shift: "Morning Shift",
    shiftTime: "08:00 AM – 04:00 PM",
  },
  {
    role: "Terminal 02 Lead",
    department: "POS",
    terminal: "Terminal 02 (Main Floor)",
    shift: "Morning Shift",
    shiftTime: "08:00 AM – 04:00 PM",
  },
  {
    role: "Terminal 03 Operator",
    department: "POS",
    terminal: "Terminal 03 (Takeaway)",
    shift: "Evening Shift",
    shiftTime: "04:00 PM – 12:00 AM",
  },
  {
    role: "Terminal 04 Operator",
    department: "POS",
    terminal: "Terminal 04 (VIP Lounge)",
    shift: "Evening Shift",
    shiftTime: "04:00 PM – 12:00 AM",
  },
  {
    role: "Sous Chef — KDS 02",
    department: "Kitchen",
    terminal: "KDS 02 (Prep Station)",
    shift: "Evening Shift",
    shiftTime: "04:00 PM – 12:00 AM",
  },
];

export const ACCOUNT_USER_ROLES = [
  {
    role: "User",
    department: "User",
    terminal: "Customer Account",
    shift: "Registered User",
    shiftTime: "Standard Access",
  },
];

export const USER_ROLES = [...EMPLOYEE_ROLES, ...ACCOUNT_USER_ROLES];

import { state, write } from "../client";
export const INITIAL_EMPLOYEES = [],
  INITIAL_ACCOUNT_USERS = [],
  INITIAL_ADMIN_USERS = [];
export const getStoredUsers = () => state.users || [];
export const createStoredUser = (values) =>
  write("admin/accounts", { action: "create", values });
export const updateStoredUser = (userId, values) =>
  write("admin/accounts", { action: "update", userId, values });
export const deleteStoredUser = (userId) =>
  write("admin/accounts", { action: "delete", userId });
export const toggleDisableStoredUser = (userId) =>
  write("admin/accounts", { action: "toggle", userId });
