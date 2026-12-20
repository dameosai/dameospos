"use client";
import { agent, request } from "../client";
export const DEFAULT_AGENT_PIN = "";
export const getStoredPin = () => (agent.hasPin ? "••••" : "");
export const getStoredTwoFactor = () => agent.twoFactor || {};
export const getAuthStatus = () => (agent.id ? "authenticated" : "logged_out");
export const verifyAgentCredentials = (username, pin) =>
  request("unlock", { username, pin }).catch((e) => ({ error: e.message }));
export const verifyAgentPasswordCredentials = (identifier, password, code) =>
  request("login", { identifier, password, code, includeDashboard: true }).catch((e) => ({
    error: e.message,
    retryAfter: e.retryAfter,
  }));
export async function logoutTerminal() {
  await request("logout", {});
  location.replace("/cafe-demo/auth/login");
}
export async function lockTerminal() {
  const r = await request("lock", {});
  if (r.password) {
    location.replace("/cafe-demo/auth/login");
    return false;
  }
  return true;
}
