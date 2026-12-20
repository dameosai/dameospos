"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { agent, load } from "@/components/client";
import { lockTerminal, logoutTerminal } from "@/components/auth/authStore";

const STAFF_IDLE_LOCK_MS = 10 * 60 * 1000; // 10 minutes for POS & Kitchen
const ADMIN_IDLE_LOGOUT_MS = 60 * 60 * 1000; // 1 hour for Admin

export default function Gate({ children }) {
  const path = usePathname();
  const open = path.split("/").includes("auth");
  const [ready, setReady] = useState("");
  useEffect(() => {
    if (open) return;
    let active = true;
    const check = async () => {
      try {
        await load(path);
        if (!active) return;
        if (
          agent.department !== "Admin" &&
          path.split("/")[2] !== agent.department.toLowerCase()
        )
          throw Error();
        setReady(path);
      } catch {
        if (active) location.replace("/cafe-demo/auth/login");
      }
    };
    check();
    const refresh = () => { if (!document.hidden) check(); };
    const timer = setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [open, path]);

  useEffect(() => {
    if (open || ready !== path) return;
    const role = agent.department;
    if (!role) return;

    const timeoutMs =
      role === "Admin" ? ADMIN_IDLE_LOGOUT_MS : STAFF_IDLE_LOCK_MS;
    let idleTimer;

    const onIdle = async () => {
      if (role === "Admin") {
        await logoutTerminal();
        return;
      }
      const locked = await lockTerminal();
      if (locked) {
        const target =
          role === "Kitchen"
            ? "/cafe-demo/kitchen/auth/login"
            : "/cafe-demo/pos/auth/login";
        location.replace(target);
      }
    };

    const resetTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(onIdle, timeoutMs);
    };

    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];
    for (const evt of events) {
      window.addEventListener(evt, resetTimer, { passive: true });
    }
    resetTimer();

    return () => {
      clearTimeout(idleTimer);
      for (const evt of events) {
        window.removeEventListener(evt, resetTimer);
      }
    };
  }, [open, ready, path]);

  return open || ready === path ? children : null;
}
