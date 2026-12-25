"use client";

import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle({ floating = false }) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setMounted(true);
      // Read from localStorage or system preference
      const stored = localStorage.getItem("DameosPOS_pos_theme");
      if (stored === "dark") {
        setIsDark(true);
        document.documentElement.classList.add("dark");
      } else if (stored === "light") {
        setIsDark(false);
        document.documentElement.classList.remove("dark");
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setIsDark(true);
        document.documentElement.classList.add("dark");
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);

    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("DameosPOS_pos_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("DameosPOS_pos_theme", "light");
    }
  };

  // Prevent hydration mismatch on initial render
  if (!mounted) {
    if (floating) return null;
    return (
      <div className="w-9 h-9 p-2 rounded-xl text-gray-400">
        <Moon className="w-5 h-5 opacity-0" />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={
        floating
          ? "fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] shadow-lg hover:shadow-xl hover:scale-110 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer group"
          : "p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100 transition-all active:scale-95 flex items-center justify-center cursor-pointer"
      }
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-amber-400 transition-transform duration-500 group-hover:rotate-90 hover:rotate-45" />
      ) : (
        <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300 transition-transform duration-500 group-hover:-rotate-12 hover:-rotate-12" />
      )}
    </button>
  );
}
