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

export const INITIAL_EMPLOYEES = [
  {
    userId: "AGT-009",
    firstName: "Angelina",
    lastName: "Jolie",
    name: "Angelina Jolie",
    username: "angelina",
    aliases: ["angelina.jolie"],
    email: "angelina.jolie@DameosPOS.pos",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3001234567",
    address: "House 24, Street 7, Gulberg III, Lahore",
    permanentAddress: "Villa 12, Clifton Block 4, Karachi",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80",
    role: "Terminal 01 Lead",
    department: "POS",
    terminal: "Terminal 01 (Main Floor)",
    shift: "Morning Shift",
    shiftTime: "08:00 AM – 04:00 PM",
    password: "password123",
    status: "Active",
  },
  {
    userId: "KCH-004",
    firstName: "Marco",
    lastName: "Pierre",
    name: "Marco Pierre",
    username: "marco.pierre",
    aliases: ["marco"],
    email: "marco.pierre@DameosPOS.pos",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3014567890",
    address: "Flat 8B, DHA Phase 5, Lahore",
    permanentAddress: "Street 14, Sector F-7/2, Islamabad",
    avatar:
      "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=120&h=120&q=80",
    role: "Head Kitchen Chef — KDS 01",
    department: "Kitchen",
    terminal: "KDS 01 (Main Kitchen)",
    shift: "Morning Shift",
    shiftTime: "08:00 AM – 04:00 PM",
    password: "password123",
    status: "Active",
  },
  {
    userId: "AGT-014",
    firstName: "Marcus",
    lastName: "Vance",
    name: "Marcus Vance",
    username: "marcus.vance",
    aliases: ["marcus"],
    email: "marcus.vance@DameosPOS.pos",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3027654321",
    address: "Apartment 12, Model Town, Lahore",
    permanentAddress: "House 9, Satellite Town, Rawalpindi",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80",
    role: "Terminal 02 Lead",
    department: "POS",
    terminal: "Terminal 02 (Main Floor)",
    shift: "Morning Shift",
    shiftTime: "08:00 AM – 04:00 PM",
    password: "password123",
    status: "Active",
  },
  {
    userId: "AGT-021",
    firstName: "Sophia",
    lastName: "Chen",
    name: "Sophia Chen",
    username: "sophia.chen",
    aliases: ["sophia"],
    email: "sophia.chen@DameosPOS.pos",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3039871234",
    address: "Suite 5, Johar Town, Lahore",
    permanentAddress: "Block C, North Nazimabad, Karachi",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80",
    role: "Terminal 03 Operator",
    department: "POS",
    terminal: "Terminal 03 (Takeaway)",
    shift: "Evening Shift",
    shiftTime: "04:00 PM – 12:00 AM",
    password: "password123",
    status: "Active",
  },
  {
    userId: "AGT-033",
    firstName: "Tariq",
    lastName: "Mahmood",
    name: "Tariq Mahmood",
    username: "tariq.mahmood",
    aliases: ["tariq"],
    email: "tariq.mahmood@DameosPOS.pos",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3045558899",
    address: "House 19, Bahria Town, Lahore",
    permanentAddress: "Canal Road, Faisalabad",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
    role: "Terminal 04 Operator",
    department: "POS",
    terminal: "Terminal 04 (VIP Lounge)",
    shift: "Evening Shift",
    shiftTime: "04:00 PM – 12:00 AM",
    password: "password123",
    status: "Active",
  },
  {
    userId: "KCH-008",
    firstName: "Ayesha",
    lastName: "Khan",
    name: "Ayesha Khan",
    username: "ayesha.khan",
    aliases: ["ayesha"],
    email: "ayesha.khan@DameosPOS.pos",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3052223344",
    address: "House 42, Cavalry Ground, Lahore",
    permanentAddress: "University Town, Peshawar",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&h=120&q=80",
    role: "Sous Chef — KDS 02",
    department: "Kitchen",
    terminal: "KDS 02 (Prep Station)",
    shift: "Evening Shift",
    shiftTime: "04:00 PM – 12:00 AM",
    password: "password123",
    status: "Active",
  },
];

export const INITIAL_ACCOUNT_USERS = [
  {
    userId: "USR-001",
    firstName: "Sarah",
    lastName: "Ahmed",
    name: "Sarah Ahmed",
    username: "sarah.ahmed",
    aliases: ["sarah"],
    email: "sarah.ahmed@gmail.com",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3101122334",
    address: "House 11, Street 4, DHA Phase 2, Lahore",
    permanentAddress: "House 11, Street 4, DHA Phase 2, Lahore",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80",
    role: "User",
    department: "User",
    terminal: "Customer Account",
    shift: "Registered User",
    shiftTime: "Standard Access",
    password: "password123",
    status: "Active",
  },
  {
    userId: "USR-002",
    firstName: "Bilal",
    lastName: "Khan",
    name: "Bilal Khan",
    username: "bilal.khan",
    aliases: ["bilal"],
    email: "bilal.khan@gmail.com",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3214455667",
    address: "Apartment 7C, Gulberg II, Lahore",
    permanentAddress: "Sector G-9/3, Islamabad",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80",
    role: "User",
    department: "User",
    terminal: "Customer Account",
    shift: "Registered User",
    shiftTime: "Standard Access",
    password: "password123",
    status: "Active",
  },
  {
    userId: "USR-003",
    firstName: "Ayesha",
    lastName: "Malik",
    name: "Ayesha Malik",
    username: "ayesha.malik",
    aliases: ["ayesha.m"],
    email: "ayesha.malik@gmail.com",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3337788990",
    address: "Plot 28, Johar Town Block H, Lahore",
    permanentAddress: "Model Town B, Bahawalpur",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&h=120&q=80",
    role: "User",
    department: "User",
    terminal: "Customer Account",
    shift: "Registered User",
    shiftTime: "Standard Access",
    password: "password123",
    status: "Active",
  },
  {
    userId: "USR-004",
    firstName: "Usman",
    lastName: "Farooq",
    name: "Usman Farooq",
    username: "usman.farooq",
    aliases: ["usman"],
    email: "usman.farooq@gmail.com",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3456677881",
    address: "Street 19, Wapda Town, Lahore",
    permanentAddress: "People's Colony, Faisalabad",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
    role: "User",
    department: "User",
    terminal: "Customer Account",
    shift: "Registered User",
    shiftTime: "Standard Access",
    password: "password123",
    status: "Active",
  },
  {
    userId: "USR-005",
    firstName: "Zainab",
    lastName: "Raza",
    name: "Zainab Raza",
    username: "zainab.raza",
    aliases: ["zainab"],
    email: "zainab.raza@gmail.com",
    countryIso: "PK",
    countryCode: "+92",
    mobileNumber: "3069988776",
    address: "Flat 3A, Askari 11, Lahore",
    permanentAddress: "Clifton Block 8, Karachi",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80",
    role: "User",
    department: "User",
    terminal: "Customer Account",
    shift: "Registered User",
    shiftTime: "Standard Access",
    password: "password123",
    status: "Active",
  },
];

export const INITIAL_ADMIN_USERS = [
  ...INITIAL_EMPLOYEES,
  ...INITIAL_ACCOUNT_USERS,
];

function hydrateInitialUsersWithPosProfile() {
  if (typeof window === "undefined") return INITIAL_ADMIN_USERS;
  try {
    const rawProfile = localStorage.getItem(POS_PROFILE_STORAGE_KEY);
    if (!rawProfile) return INITIAL_ADMIN_USERS;
    const saved = JSON.parse(rawProfile);
    return INITIAL_ADMIN_USERS.map((user) => {
      if (user.userId !== "AGT-009") return user;
      const firstName = saved?.firstName || user.firstName;
      const lastName = saved?.lastName || user.lastName;
      return {
        ...user,
        firstName,
        lastName,
        name: `${firstName} ${lastName}`.trim() || user.name,
        email: saved?.email || user.email,
        countryIso: saved?.countryIso || user.countryIso,
        countryCode: saved?.countryCode || user.countryCode,
        mobileNumber: saved?.mobileNumber || user.mobileNumber,
        address: saved?.address ?? user.address,
        permanentAddress: saved?.permanentAddress ?? user.permanentAddress,
        avatar: saved?.avatar || user.avatar,
      };
    });
  } catch {
    return INITIAL_ADMIN_USERS;
  }
}

export function getStoredUsers() {
  if (typeof window === "undefined") return INITIAL_ADMIN_USERS;
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      const seeded = hydrateInitialUsersWithPosProfile();
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = hydrateInitialUsersWithPosProfile();
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const hasAccountUsers = parsed.some(
      (u) => u?.department === "User" && u?.role === "User"
    );
    if (!hasAccountUsers) {
      const merged = [...parsed, ...INITIAL_ACCOUNT_USERS];
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
    return parsed;
  } catch {
    return INITIAL_ADMIN_USERS;
  }
}

function notifyUsersChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(USERS_UPDATED_EVENT));
  window.dispatchEvent(new Event("DameosPOS_pos_data_updated"));
}

export function saveStoredUsers(users) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  notifyUsersChanged();
}

function syncPosProfileFromUser(user) {
  if (typeof window === "undefined" || !user || user.userId !== "AGT-009") return;
  try {
    const raw = localStorage.getItem(POS_PROFILE_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : {};
    const merged = {
      ...existing,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      email: user.email,
      countryIso: user.countryIso,
      countryCode: user.countryCode,
      mobileNumber: user.mobileNumber,
      address: user.address,
      permanentAddress: user.permanentAddress,
      avatar: user.avatar,
    };
    localStorage.setItem(POS_PROFILE_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage errors
  }
}

const POS_PASSWORD_STORAGE_KEY = "DameosPOS_pos_agent_password";

export function createStoredUser(newUserFields) {
  const users = getStoredUsers();
  const isAccountUser =
    newUserFields.department === "User" || newUserFields.role === "User";
  const rolePool = isAccountUser ? ACCOUNT_USER_ROLES : EMPLOYEE_ROLES;
  const roleMeta =
    rolePool.find((r) => r.role === newUserFields.role) || rolePool[0];
  const department =
    roleMeta?.department || newUserFields.department || "POS";
  const prefix =
    department === "User"
      ? "USR"
      : department === "Admin"
      ? "ADM"
      : department === "Kitchen"
      ? "KCH"
      : "AGT";

  const existingNumbers = users.map((u) => {
    const match = String(u.userId || "").match(new RegExp(`^${prefix}-(\\d+)$`));
    return match ? parseInt(match[1], 10) : 0;
  });
  let nextNum =
    (existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0) + 1;
  let userId = `${prefix}-${String(nextNum).padStart(3, "0")}`;
  while (users.some((u) => u.userId === userId)) {
    nextNum += 1;
    userId = `${prefix}-${String(nextNum).padStart(3, "0")}`;
  }

  const firstName = (newUserFields.firstName || "").trim();
  const lastName = (newUserFields.lastName || "").trim();
  const username = (newUserFields.username || "").trim().replace(/^@+/, "");
  const name = `${firstName} ${lastName}`.trim() || username;
  const defaultDomain = department === "User" ? "DameosPOS.user" : "DameosPOS.pos";
  const email =
    (newUserFields.email || "").trim() || `${username}@${defaultDomain}`;
  const password =
    typeof newUserFields.password === "string" &&
    newUserFields.password.length > 0
      ? newUserFields.password
      : "password123";

  const newUser = {
    userId,
    firstName,
    lastName,
    name,
    username,
    aliases: [],
    email,
    countryIso: newUserFields.countryIso || "PK",
    countryCode: newUserFields.countryCode || "+92",
    mobileNumber: (newUserFields.mobileNumber || "").trim(),
    address: (newUserFields.address || "").trim(),
    permanentAddress: (newUserFields.permanentAddress || "").trim(),
    avatar:
      newUserFields.avatar ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80",
    role: roleMeta?.role || newUserFields.role || rolePool[0].role,
    department,
    terminal: roleMeta?.terminal || newUserFields.terminal || "",
    shift: roleMeta?.shift || newUserFields.shift || "Morning Shift",
    shiftTime: (
      newUserFields.shiftTime ||
      roleMeta?.shiftTime ||
      "08:00 AM – 04:00 PM"
    ).trim(),
    password,
    status: "Active",
  };

  saveStoredUsers([newUser, ...users]);
  return newUser;
}

export function updateStoredUser(userId, updatedFields) {
  const users = getStoredUsers();
  const roleMeta = USER_ROLES.find((r) => r.role === updatedFields.role);
  const hasNewPassword =
    typeof updatedFields.password === "string" &&
    updatedFields.password.length > 0;

  let updatedUser = null;
  const nextUsers = users.map((user) => {
    if (user.userId !== userId) return user;
    const firstName = (updatedFields.firstName ?? user.firstName).trim();
    const lastName = (updatedFields.lastName ?? user.lastName).trim();
    const nextFields = { ...updatedFields };
    if (!hasNewPassword) {
      delete nextFields.password;
    }
    updatedUser = {
      ...user,
      ...nextFields,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`.trim() || user.name,
      department: roleMeta?.department || updatedFields.department || user.department,
      terminal: roleMeta?.terminal || updatedFields.terminal || user.terminal,
      password: hasNewPassword ? updatedFields.password : user.password,
    };
    return updatedUser;
  });

  saveStoredUsers(nextUsers);
  if (updatedUser) {
    syncPosProfileFromUser(updatedUser);
    if (
      updatedUser.userId === "AGT-009" &&
      hasNewPassword &&
      typeof window !== "undefined"
    ) {
      try {
        localStorage.setItem(POS_PASSWORD_STORAGE_KEY, updatedUser.password);
      } catch {
        // Ignore storage quota or security errors
      }
    }
  }
  return updatedUser;
}

export function deleteStoredUser(userId) {
  const users = getStoredUsers();
  const nextUsers = users.filter((user) => user.userId !== userId);
  saveStoredUsers(nextUsers);
  return nextUsers;
}

export function toggleDisableStoredUser(userId) {
  const users = getStoredUsers();
  let toggledUser = null;
  const nextUsers = users.map((user) => {
    if (user.userId !== userId) return user;
    const nextStatus = user.status === "Disabled" ? "Active" : "Disabled";
    toggledUser = { ...user, status: nextStatus };
    return toggledUser;
  });
  saveStoredUsers(nextUsers);
  return toggledUser;
}

/**
 * Verifies that an account exists in the Admin User directory and is Active (not Disabled).
 * Blocks deleted or disabled users with "Account not active or not found."
 */
export function verifyUserAccountActive(identifierInput) {
  const normalized = (identifierInput || "").trim().toLowerCase();
  if (!normalized) {
    return {
      ok: false,
      error: "Please enter your email address or username.",
    };
  }

  const users = getStoredUsers();
  const matchedUser = users.find((user) => {
    const candidates = [
      user.userId,
      user.username,
      user.email,
      user.name,
      ...(Array.isArray(user.aliases) ? user.aliases : []),
    ]
      .filter(Boolean)
      .map((val) => String(val).trim().toLowerCase());

    return candidates.includes(normalized);
  });

  if (!matchedUser || matchedUser.status === "Disabled") {
    return {
      ok: false,
      error: "Account not active or not found.",
    };
  }

  return { ok: true, user: matchedUser };
}
