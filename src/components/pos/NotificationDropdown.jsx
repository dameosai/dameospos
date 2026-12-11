"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  Bell, 
  Flame, 
  CheckCircle2, 
  XCircle, 
  CalendarDays, 
  ShoppingCart, 
  Clock, 
  ArrowRight, 
  Check, 
  Ban,
  Filter,
  X
} from "lucide-react";
import { 
  getStoredNotifications, 
  markAllNotificationsAsRead, 
  markNotificationAsRead 
} from "./ordersStore";

export default function NotificationDropdown({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const dropdownRef = useRef(null);

  // Sync notifications
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setNotifications(getStoredNotifications());
      }
    });

    const handleUpdate = () => {
      setNotifications(getStoredNotifications());
    };

    window.addEventListener("DameosPOS_pos_data_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      cancelled = true;
      window.removeEventListener("DameosPOS_pos_data_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Filter notifications by category and limit to TOP 5
  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "all") return true;
    if (activeTab === "status") return n.type === "status_update";
    if (activeTab === "creation") return n.type === "order_created";
    if (activeTab === "cancellation") return n.type === "order_cancelled";
    if (activeTab === "reservation") return n.type === "reservation";
    return true;
  });

  // Exactly 5 notifications in dropdown as requested
  const displayedNotifications = filteredNotifications.slice(0, 5);

  const getNotificationIcon = (type, severity) => {
    switch (type) {
      case "status_update":
        return severity === "success" ? (
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
        );
      case "order_created":
        return (
          <div className="w-8 h-8 rounded-xl bg-[#f0f7f3] text-[#254d38] flex items-center justify-center shrink-0 border border-[#254d38]/20">
            <ShoppingCart className="w-4 h-4" />
          </div>
        );
      case "order_cancelled":
        return (
          <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
            <Ban className="w-4 h-4" />
          </div>
        );
      case "reservation":
        return (
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <CalendarDays className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-12 w-96 sm:w-105 bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[82vh] animate-in fade-in zoom-in-95 duration-150 transition-colors"
    >
      {/* Top Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between bg-white dark:bg-[#161d19]">
        <div className="flex items-center gap-2">
          <h3 className="font-extrabold text-sm text-gray-900 dark:text-white tracking-tight">
            Live Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="bg-[#254d38] dark:bg-[#2d6247] text-white text-[10px] font-bold px-2 py-0.2 rounded-full">
              {unreadCount} New
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsAsRead}
              className="text-[11px] font-semibold text-[#254d38] dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3 h-3" />
              <span>Mark all read</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#202a24] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="px-4 py-2 border-b border-gray-100 dark:border-[#27352d] bg-gray-50/70 dark:bg-[#1e2722] flex items-center gap-1 overflow-x-auto text-[11px]">
        {[
          { id: "all", label: "All" },
          { id: "status", label: "Status" },
          { id: "creation", label: "New Orders" },
          { id: "cancellation", label: "Cancelled" },
          { id: "reservation", label: "Reservations" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-white dark:bg-[#27352d] text-gray-900 dark:text-white shadow-2xs border border-gray-200 dark:border-[#33463b]"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List - 5 items */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-[#243129] text-xs">
        {displayedNotifications.length === 0 ? (
          <div className="py-12 text-center text-gray-400 dark:text-gray-500 text-xs">
            No notifications in this category.
          </div>
        ) : (
          displayedNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationAsRead(n.id)}
              className={`p-3.5 flex items-start gap-3 hover:bg-gray-50/80 dark:hover:bg-[#1e2722] transition cursor-pointer ${
                !n.isRead ? "bg-emerald-50/20 dark:bg-emerald-950/20" : ""
              }`}
            >
              {/* Type-based icon */}
              {getNotificationIcon(n.type, n.severity)}

              {/* Notification Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="font-bold text-gray-900 dark:text-gray-100 text-xs truncate">
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 shrink-0">
                    {n.time}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-[11px] leading-relaxed mt-0.5">
                  {n.message}
                </p>

                {/* Direct Action Link */}
                <div className="mt-2 flex items-center justify-between">
                  <Link
                    href={n.link}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#254d38] dark:text-emerald-400 hover:underline"
                  >
                    <span>Inspect Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>

                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100 dark:ring-emerald-950"></span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Info & View All Link */}
      <div className="p-3 bg-gray-50 dark:bg-[#1a231e] border-t border-gray-100 dark:border-[#27352d] flex items-center justify-between text-xs">
        <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
          Showing 5 of {notifications.length} alerts
        </span>
        <Link
          href="/cafe-demo/pos/notifications"
          onClick={onClose}
          className="inline-flex items-center gap-1 font-bold text-xs text-[#254d38] dark:text-emerald-400 hover:underline bg-[#f0f7f3] dark:bg-[#202d25] border border-[#254d38]/20 dark:border-emerald-700/30 px-3 py-1.5 rounded-xl transition hover:bg-[#e4efe8] dark:hover:bg-[#26372d]"
        >
          <span>View All Notifications</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
