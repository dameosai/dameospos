"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Briefcase,
  Users,
  UtensilsCrossed,
  CreditCard,
  LogOut,
  X,
} from "lucide-react";
import { logoutTerminal } from "@/components/auth/authStore";

export const DEFAULT_ADMIN_NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/cafe-demo/admin/dashboard",
    icon: LayoutGrid,
    isRoot: true,
  },
  {
    label: "Menu",
    href: "/cafe-demo/admin/menu",
    matchPrefix: "/cafe-demo/admin/menu",
    icon: UtensilsCrossed,
  },
  {
    label: "Employees",
    href: "/cafe-demo/admin/employees",
    matchPrefix: "/cafe-demo/admin/employee",
    icon: Briefcase,
  },
  {
    label: "User",
    href: "/cafe-demo/admin/user",
    icon: Users,
  },
  {
    label: "Subscription",
    href: "/cafe-demo/admin/subscription",
    icon: CreditCard,
  },
];

/**
 * Reusable Admin Sidebar matching the rounded card structure of the reference UI
 * while preserving the DameosPOS logo, POS color scheme, and zero dummy links.
 */
export default function Sidebar({
  navItems = DEFAULT_ADMIN_NAV_ITEMS,
  isOpen = false,
  onClose,
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    return logoutTerminal();
  };

  const isNavItemActive = (item) => {
    if (item.isRoot) {
      return (
        pathname === "/cafe-demo/admin" ||
        pathname === "/cafe-demo/admin/dashboard"
      );
    }
    return pathname.startsWith(item.matchPrefix || item.href);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] lg:rounded-3xl shadow-xs transition-colors duration-200 overflow-hidden">
      {/* Brand Logo Header - exact DameosPOS logo inside POS primary green badge */}
      <div className="px-5 pt-5 pb-4 flex items-center justify-between">
        <Link
          href="/cafe-demo/admin/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 group"
        >
          <img
            src="/logo/dameosai.png"
            alt="DameosPOS"
            className="h-9 w-auto object-contain"
          />
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1e2722] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Section */}
      <div className="px-4 pt-2 flex-1 overflow-y-auto">
        <p className="px-3 pb-2 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
          Main
        </p>

        <nav className="space-y-1" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm transition-all ${
                  active
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white font-semibold shadow-xs"
                    : "text-gray-600 dark:text-gray-300 font-medium hover:text-gray-900 dark:hover:text-white hover:bg-[#f0f7f3] dark:hover:bg-[#1e2722]"
                }`}
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout Button */}
      <div className="p-4 mt-auto border-t border-gray-100 dark:border-[#27352d]">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/25 hover:bg-red-100/80 dark:hover:bg-red-950/40 border border-red-200/70 dark:border-red-900/40 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Rounded Floating Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 lg:my-4 lg:ml-4 lg:h-[calc(100vh-2rem)] sticky top-4 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
