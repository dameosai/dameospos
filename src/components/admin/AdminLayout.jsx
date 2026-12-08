"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

/**
 * Reusable Admin Layout shell combining the floating Sidebar, Header,
 * and scrollable main content region.
 */
export default function AdminLayout({
  children,
  title,
  subtitle,
  searchQuery = "",
  onSearchChange,
  searchPlaceholder,
  navItems,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      {/* Left Navigation Sidebar */}
      <Sidebar
        navItems={navItems}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          subtitle={subtitle}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 pb-6 pt-3 overflow-x-hidden">
          <div className="max-w-[1400px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
