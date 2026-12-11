"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  ShoppingCart, 
  History, 
  ReceiptText, 
  CalendarDays,
  Bell,
  ChevronDown
} from "lucide-react";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";
import ThemeToggle from "./ThemeToggle";
import { getStoredAgentProfile, getStoredNotifications, LOGGED_IN_AGENT } from "./ordersStore";
import { getAuthStatus, lockTerminal, logoutTerminal } from "../auth/authStore";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [agentProfile, setAgentProfile] = useState({
    name: LOGGED_IN_AGENT.name,
    username: "angelina.jolie",
    avatar: LOGGED_IN_AGENT.avatar,
  });

  useEffect(() => {
    const syncProfile = () => setAgentProfile(getStoredAgentProfile());
    syncProfile();
    window.addEventListener("sajiwa_pos_data_updated", syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener("sajiwa_pos_data_updated", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  // Enforce lock / logout guard across POS pages
  useEffect(() => {
    const checkAuth = () => {
      const status = getAuthStatus();
      if (status === "locked") {
        router.replace("/cafe-demo/pos/auth/login?mode=lock");
      } else if (status === "logged_out") {
        router.replace("/cafe-demo/auth/login");
      }
    };

    checkAuth();
    window.addEventListener("sajiwa_pos_auth_updated", checkAuth);
    window.addEventListener("storage", checkAuth);

    return () => {
      window.removeEventListener("sajiwa_pos_auth_updated", checkAuth);
      window.removeEventListener("storage", checkAuth);
    };
  }, [router]);

  const handleLock = () => {
    lockTerminal();
    router.push("/cafe-demo/pos/auth/login?mode=lock");
  };

  const handleLogout = () => {
    logoutTerminal();
    router.push("/cafe-demo/auth/login");
  };

  // Monitor unread notifications
  useEffect(() => {
    const updateCount = () => {
      const notifs = getStoredNotifications();
      const unread = notifs.filter((n) => !n.isRead).length;
      setUnreadCount(unread);
    };

    updateCount();
    window.addEventListener("sajiwa_pos_data_updated", updateCount);
    window.addEventListener("storage", updateCount);

    return () => {
      window.removeEventListener("sajiwa_pos_data_updated", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  const navItems = [
    { label: "Product", href: "/cafe-demo/pos/pos", icon: ShoppingCart, isPosRoot: true },
    { label: "Orders", href: "/cafe-demo/pos/orders", icon: ReceiptText },
    { label: "Reservation", href: "/cafe-demo/pos/reservation", icon: CalendarDays },
    { label: "History", href: "/cafe-demo/pos/history", icon: History },
  ];

  return (
    <>
      <header className="bg-white dark:bg-[#161d19] border-b border-gray-200/80 dark:border-[#27352d] px-6 py-3 flex items-center justify-between sticky top-0 z-30 shadow-xs transition-colors duration-200">
      {/* Left Logo */}
      <div className="flex items-center gap-3">
        <Link href="/cafe-demo/pos/pos" className="flex items-center gap-2 group">
          {/* Sajiwa abstract black dual petal logo with dark mode inversion/adaptation */}
          <div className="w-8 h-8 flex items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-7 h-7 text-gray-900 dark:text-emerald-400 fill-current transition-colors">
              <path d="M12.5 4C9.5 4 7 7.5 7 12c0 3.5 1.5 6 3.8 7.3l-1.8 4.2C8.6 24.3 9.4 25 10.3 25c.3 0 .7-.1.9-.3l4.3-3.6c.5.1 1 .2 1.5.2 6 0 10-5 10-10.5C27 6.5 20.5 4 12.5 4z" opacity="0.9" />
              <path d="M19.5 28c3 0 5.5-3.5 5.5-8 0-3.5-1.5-6-3.8-7.3l1.8-4.2c.4-.8-.4-1.5-1.3-1.5-.3 0-.7.1-.9.3l-4.3 3.6c-.5-.1-1-.2-1.5-.2-6 0-10 5-10 10.5C5 25.5 11.5 28 19.5 28z" opacity="0.6" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white font-sans transition-colors">
            Sajiwa
          </span>
        </Link>
      </div>

      {/* Center Navigation Pills */}
      <nav className="flex items-center gap-1.5 bg-gray-100/70 dark:bg-[#1e2722] p-1 rounded-xl border border-gray-200/80 dark:border-[#27352d] transition-colors">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.isPosRoot 
            ? (pathname === "/cafe-demo/pos/pos" || pathname === "/cafe-demo/pos")
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/60 dark:hover:bg-[#25322b]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Right Controls & Profile */}
      <div className="flex items-center gap-2.5 relative">
        {/* Notification bell button with badge */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setIsNotifOpen((prev) => !prev)}
            className={`relative p-2 rounded-xl transition cursor-pointer ${
              isNotifOpen
                ? "bg-gray-100 dark:bg-[#202a24] text-[#254d38] dark:text-emerald-400"
                : "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#202a24] hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-[#161d19]"></span>
            )}
          </button>

          {/* Notification dropdown component */}
          <NotificationDropdown
            isOpen={isNotifOpen}
            onClose={() => setIsNotifOpen(false)}
          />
        </div>

        {/* Replaced Settings icon with Light / Dark Mode Toggle */}
        <ThemeToggle />

        {/* Avatar Profile & Dropdown */}
        <div className="relative pl-2 border-l border-gray-200 dark:border-[#27352d]">
          <button
            type="button"
            aria-label="Open profile menu"
            onClick={() => {
              setIsProfileOpen((prev) => !prev);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-2 p-1 pr-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#1e2722] transition cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-[#27352d] bg-gray-100 dark:bg-[#1e2722]">
              <Image
                src={agentProfile.avatar}
                alt={agentProfile.name}
                width={32}
                height={32}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>
          </button>

          <ProfileDropdown
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            onLock={handleLock}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  </>
  );
}
