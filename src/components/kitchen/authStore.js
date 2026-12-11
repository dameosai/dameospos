"use client";

import { verifyUserAccountActive } from "@/components/admin/usersStore";

const STORAGE_PIN_KEY = "DameosPOS_pos_agent_pin";
const STORAGE_PASSWORD_KEY = "DameosPOS_pos_agent_password";
const STORAGE_2FA_KEY = "DameosPOS_pos_agent_2fa";
const STORAGE_AUTH_STATUS_KEY = "DameosPOS_pos_auth_status"; // "authenticated" | "locked" | "logged_out"

export const DEFAULT_AGENT_USERNAME = "angelina";
export const DEFAULT_AGENT_PIN = "1234";
export const DEFAULT_AGENT_PASSWORD = "password123";

/**
 * Retrieve the current terminal PIN from localStorage (defaults to "1234").
 */
export function getStoredPin() {
  if (typeof window === "undefined") return DEFAULT_AGENT_PIN;
  const saved = localStorage.getItem(STORAGE_PIN_KEY);
  return saved && saved.trim().length >= 4 ? saved : DEFAULT_AGENT_PIN;
}

/**
 * Update the terminal PIN in localStorage from Settings.
 */
export function setStoredPin(newPin) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_PIN_KEY, newPin.trim());
  window.dispatchEvent(new Event("DameosPOS_pos_auth_updated"));
}

/**
 * Retrieve the current account password from localStorage.
 */
export function getStoredPassword() {
  if (typeof window === "undefined") return DEFAULT_AGENT_PASSWORD;
  const saved = localStorage.getItem(STORAGE_PASSWORD_KEY);
  return saved && saved.trim().length >= 6 ? saved : DEFAULT_AGENT_PASSWORD;
}

/**
 * Update the account password in localStorage from Settings.
 */
export function setStoredPassword(newPassword) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_PASSWORD_KEY, newPassword);
  window.dispatchEvent(new Event("DameosPOS_pos_auth_updated"));
}

/**
 * Retrieve 2-step authentication settings from localStorage.
 */
export function getStoredTwoFactor() {
  const fallback = {
    enabled: false,
    method: "authenticator",
    authenticatorConfigured: false,
    whatsappEnabled: false,
    emailEnabled: false,
  };
  if (typeof window === "undefined") return fallback;
  try {
    const saved = localStorage.getItem(STORAGE_2FA_KEY);
    if (!saved) return fallback;
    return { ...fallback, ...JSON.parse(saved) };
  } catch {
    return fallback;
  }
}

/**
 * Save 2-step authentication settings in localStorage.
 */
export function setStoredTwoFactor(settings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_2FA_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event("DameosPOS_pos_auth_updated"));
}

/**
 * Get current authentication status: "authenticated" | "locked" | "logged_out"
 */
export function getAuthStatus() {
  if (typeof window === "undefined") return "authenticated";
  return localStorage.getItem(STORAGE_AUTH_STATUS_KEY) || "authenticated";
}

/**
 * Set authentication status and notify listeners.
 */
export function setAuthStatus(status) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_AUTH_STATUS_KEY, status);
  window.dispatchEvent(new Event("DameosPOS_pos_auth_updated"));
}

/**
 * Validate username and PIN against active user accounts and stored PIN.
 */
export function verifyAgentCredentials(usernameInput, pinInput) {
  const accountCheck = verifyUserAccountActive(usernameInput);
  if (!accountCheck.ok) {
    return { ok: false, error: accountCheck.error };
  }

  const expectedPin = getStoredPin();
  if ((pinInput || "").trim() !== expectedPin) {
    return { ok: false, error: "Incorrect PIN. Please enter the PIN configured in Settings." };
  }

  setAuthStatus("authenticated");
  return { ok: true, user: accountCheck.user };
}

/**
 * Validate whether an email or username belongs to an active user account.
 */
export function verifyAgentIdentifier(identifierInput) {
  return verifyUserAccountActive(identifierInput);
}

/**
 * Validate email/username and password against the configured agent and stored password.
 */
export function verifyAgentPasswordCredentials(identifierInput, passwordInput) {
  const idCheck = verifyAgentIdentifier(identifierInput);
  if (!idCheck.ok) {
    return idCheck;
  }

  const expectedPassword = idCheck.user?.password || getStoredPassword();
  if ((passwordInput || "") !== expectedPassword) {
    return { ok: false, error: "Incorrect password. Please try again." };
  }

  setAuthStatus("authenticated");
  return { ok: true, user: idCheck.user };
}

/**
 * Lock the Kitchen terminal (retains agent identity, requires PIN to unlock).
 */
export function lockTerminal() {
  setAuthStatus("locked");
}

/**
 * Log out of the Kitchen terminal (requires both username and PIN).
 */
export function logoutTerminal() {
  setAuthStatus("logged_out");
}
