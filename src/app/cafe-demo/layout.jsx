"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { agent, load } from "@/components/client";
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
  return open || ready === path ? children : null;
}
