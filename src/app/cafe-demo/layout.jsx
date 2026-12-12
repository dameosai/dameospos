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
        await load();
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
    const timer = setInterval(check, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, path]);
  return open || ready === path ? children : null;
}
