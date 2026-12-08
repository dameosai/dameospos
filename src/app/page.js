import Link from "next/link";
import { 
  ShoppingCart, 
  CalendarDays, 
  ArrowRight, 
  Store, 
  ShieldCheck, 
  History, 
  Utensils 
} from "lucide-react";

export const metadata = {
  title: "Sajiwa Healthy Dining - POS, Kitchen Orders & Reservations",
  description: "Modern Point of Sale terminal, kitchen order management, immutable order history, and Table Reservation system for Sajiwa restaurant.",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 flex flex-col items-center justify-center p-6 font-sans transition-colors duration-200">
      <div className="max-w-3xl w-full bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-8 sm:p-12 shadow-sm text-center">
        {/* Brand Logo */}
        <div className="w-16 h-16 mx-auto mb-6 bg-[#254d38] text-white rounded-2xl flex items-center justify-center shadow-md">
          <svg viewBox="0 0 32 32" className="w-10 h-10 fill-current">
            <path d="M12.5 4C9.5 4 7 7.5 7 12c0 3.5 1.5 6 3.8 7.3l-1.8 4.2C8.6 24.3 9.4 25 10.3 25c.3 0 .7-.1.9-.3l4.3-3.6c.5.1 1 .2 1.5.2 6 0 10-5 10-10.5C27 6.5 20.5 4 12.5 4z" opacity="0.9" />
            <path d="M19.5 28c3 0 5.5-3.5 5.5-8 0-3.5-1.5-6-3.8-7.3l1.8-4.2c.4-.8-.4-1.5-1.3-1.5-.3 0-.7.1-.9.3l-4.3 3.6c-.5-.1-1-.2-1.5-.2-6 0-10 5-10 10.5C5 25.5 11.5 28 19.5 28z" opacity="0.6" />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Sajiwa Dining Operations
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-lg mx-auto">
          High-performance Point-of-Sale terminal, live kitchen order workflow, table reservations, and non-deletable audit history.
        </p>

        {/* 4 Operations Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 text-left">
          {/* POS Terminal Card */}
          <Link
            href="/pos/pos"
            className="group p-5 rounded-2xl border border-gray-200/80 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#1e2722] hover:border-[#254d38] dark:hover:border-emerald-600 hover:bg-[#f0f7f3] dark:hover:bg-[#13221b] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#254d38] text-white flex items-center justify-center mb-3">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-[#254d38] dark:group-hover:text-emerald-400">
                POS Terminal
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Order catalog, table selector, customizations, cart breakdown, and payment processing.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#254d38] dark:text-emerald-400">
              <span>Open POS Terminal</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Kitchen Orders Card */}
          <Link
            href="/pos/orders"
            className="group p-5 rounded-2xl border border-gray-200/80 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#1e2722] hover:border-blue-600 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-3">
                <Utensils className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                Kitchen & Orders
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Live statuses (Pending, Cooking, Delivered/Sent), kitchen timers, and order cancellation.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <span>View Active Orders</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Table Reservation Card */}
          <Link
            href="/pos/reservation"
            className="group p-5 rounded-2xl border border-gray-200/80 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#1e2722] hover:border-emerald-600 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-3">
                <CalendarDays className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                Table Reservations
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Dining room floor plan layout, reservation master table, and walk-in seating.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <span>Manage Reservations</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Audit History Card */}
          <Link
            href="/pos/history"
            className="group p-5 rounded-2xl border border-gray-200/80 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#1e2722] hover:border-amber-600 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center mb-3">
                <History className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-amber-500 dark:group-hover:text-amber-400">
                Audit History
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Permanent, non-deletable order history logs with agent IDs, table numbers, and timestamps.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <span>View Audit Logs</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Tracking & Metadata Info Badge + Notifications link */}
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-[#27352d] flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400 dark:text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Configured with custom SEO & tracking robots rules (Follow / DoNotFollow)</span>
          </div>
          <Link
            href="/pos/notifications"
            className="text-xs font-semibold text-[#254d38] dark:text-emerald-400 hover:underline"
          >
            All Notifications &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
