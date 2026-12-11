"use client";

import { useState, useEffect, useMemo } from "react";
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
  Ban, 
  Search, 
  CheckCheck
} from "lucide-react";
import { 
  getStoredNotifications, 
  markAllNotificationsAsRead, 
  markNotificationAsRead,
  LOGGED_IN_AGENT 
} from "./ordersStore";

export default function NotificationsView() {
  const [notifications, setNotifications] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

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

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const statusUpdatesCount = notifications.filter((n) => n.type === "status_update").length;
  const cancellationsCount = notifications.filter((n) => n.type === "order_cancelled").length;
  const reservationsCount = notifications.filter((n) => n.type === "reservation").length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const matchSearch =
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.message.toLowerCase().includes(search.toLowerCase());

      const matchCategory =
        activeCategory === "all" ||
        (activeCategory === "status" && n.type === "status_update") ||
        (activeCategory === "creation" && n.type === "order_created") ||
        (activeCategory === "cancellation" && n.type === "order_cancelled") ||
        (activeCategory === "reservation" && n.type === "reservation");

      return matchSearch && matchCategory;
    });
  }, [notifications, search, activeCategory]);

  const getNotificationIcon = (type, severity) => {
    switch (type) {
      case "status_update":
        return severity === "success" ? (
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
        );
      case "order_created":
        return (
          <div className="w-10 h-10 rounded-2xl bg-[#f0f7f3] dark:bg-[#1a2b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center shrink-0 border border-[#254d38]/20 dark:border-emerald-700/30">
            <ShoppingCart className="w-5 h-5" />
          </div>
        );
      case "order_cancelled":
        return (
          <div className="w-10 h-10 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
            <Ban className="w-5 h-5" />
          </div>
        );
      case "reservation":
        return (
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
        );
    }
  };

  const getBadgeType = (type) => {
    switch (type) {
      case "status_update":
        return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900";
      case "order_created":
        return "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900";
      case "order_cancelled":
        return "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900";
      case "reservation":
        return "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900";
      default:
        return "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700";
    }
  };

  const getBadgeLabel = (type) => {
    switch (type) {
      case "status_update":
        return "Live Status";
      case "order_created":
        return "Order Created";
      case "order_cancelled":
        return "Order Cancelled";
      case "reservation":
        return "Reservation";
      default:
        return "Alert";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#254d38] dark:text-emerald-400" />
            <span>All System Notifications & Activity Log</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Real-time feed of live kitchen orders, creations, cancellations, and table bookings for {LOGGED_IN_AGENT.name}.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsAsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#f0f7f3] dark:bg-[#1c2e24] text-[#254d38] dark:text-emerald-400 hover:bg-[#e4efe8] dark:hover:bg-[#233a2d] border border-[#254d38]/20 dark:border-emerald-600/30 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All As Read</span>
          </button>
        )}
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#254d38] text-white flex items-center justify-center font-bold text-sm">
            {notifications.length}
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">All Alerts</span>
            <span className="block text-sm font-bold text-gray-900 dark:text-white">Total Notifications</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
            {statusUpdatesCount}
          </div>
          <div>
            <span className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">Live Order Updates</span>
            <span className="block text-sm font-bold text-gray-900 dark:text-white">Cooking & Delivery</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-sm">
            {reservationsCount}
          </div>
          <div>
            <span className="text-[11px] text-amber-800 dark:text-amber-400 font-medium">Table Bookings</span>
            <span className="block text-sm font-bold text-gray-900 dark:text-white">Reservations</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold text-sm">
            {cancellationsCount}
          </div>
          <div>
            <span className="text-[11px] text-red-700 dark:text-red-400 font-medium">Cancellations</span>
            <span className="block text-sm font-bold text-gray-900 dark:text-white">Voided Orders</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-5 shadow-xs space-y-4 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-[#27352d]">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: "all", label: "All Notifications" },
              { id: "status", label: "Live Order Status" },
              { id: "creation", label: "Order Creation" },
              { id: "cancellation", label: "Cancellations" },
              { id: "reservation", label: "Reservations" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-64 max-w-full">
            <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search notifications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-xl pl-9 pr-3 py-1.5 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 transition"
            />
          </div>
        </div>

        {/* Full Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length === 0 ? (
            <div className="py-14 text-center text-gray-400 dark:text-gray-500 text-xs">
              No notifications matching your filter criteria.
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:shadow-2xs cursor-pointer ${
                  !notif.isRead
                    ? "bg-[#fbfefc] dark:bg-[#18261e] border-emerald-200 dark:border-emerald-800/80"
                    : "bg-[#fbfbfa] dark:bg-[#1a231e] border-gray-200/80 dark:border-[#27352d]"
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  {getNotificationIcon(notif.type, notif.severity)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-gray-900 dark:text-white text-xs truncate">
                        {notif.title}
                      </h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getBadgeType(
                          notif.type
                        )}`}
                      >
                        {getBadgeLabel(notif.type)}
                      </span>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100 dark:ring-emerald-950"></span>
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-xs mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                </div>

                {/* Right metadata & Action link */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-800">
                  <span className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500 font-medium">
                    <Clock className="w-3 h-3" />
                    <span>{notif.time}</span>
                  </span>

                  <Link
                    href={notif.link}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#254d38] dark:text-emerald-400 hover:underline"
                  >
                    <span>Inspect</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
