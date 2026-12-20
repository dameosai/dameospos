"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { request } from "@/components/client";

const PACKAGE_LABELS = {
  monthly: "Monthly",
  yearly: "Yearly",
  lifetime: "Lifetime",
};

const DEFAULT_FACILITIES = [
  "Point of Sale (POS) Terminal with Card & List Views",
  "Kitchen Display System (KDS) & Live Order Status",
  "Admin Dashboard, Sales Analytics & Reporting",
  "Menu Management with Categories, Variants & Modifiers",
  "Table Reservations & Floor Management",
  "Bluetooth Thermal Receipt Printing (SC03h)",
  "Role-Based Access Control (Admin, POS, Kitchen, User)",
  "DPOS-XXXX Employee IDs & Directory Management",
  "Shift PIN Lock (10 min idle) & Admin Auto-Logout (1 hr)",
  "5-Attempt / 5-Min Login Brute-Force Lockout",
  "Two-Factor Authentication (Authenticator, Email & WhatsApp OTP)",
  "Automated Email Service (Nodemailer SMTP) & Password Recovery",
];

function formatDate(iso) {
  if (!iso) return "Never (Lifetime Access)";
  try {
    return new Date(iso).toLocaleDateString("en-PK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return String(iso);
  }
}

export default function SubscriptionView() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSubscription = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request("admin/subscription");
      setSubscription(data);
    } catch (e) {
      setError(e.message || "Could not load subscription details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscription();
  }, []);

  const packageType = subscription?.package_type || "monthly";
  const pricePkr = Number(subscription?.price_pkr ?? 0);
  const status = subscription?.status || "active";
  const facilities =
    Array.isArray(subscription?.facilities) && subscription.facilities.length > 0
      ? subscription.facilities
      : DEFAULT_FACILITIES;

  return (
    <div className="min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 lg:px-5 lg:py-4 gap-4">
        <Header
          title="Subscription"
          subtitle="Active DameosPOS plan, billing schedule, and included facilities"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="px-4 lg:px-0 pb-8 space-y-5">
          {error && (
            <div className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300 flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={loadSubscription}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-100 dark:bg-red-900/40 font-semibold text-xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}

          {/* Top 3 Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Package Type */}
            <div className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Package Type
                </span>
                <div className="w-10 h-10 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {loading ? "Loading..." : PACKAGE_LABELS[packageType] || packageType}
                </p>
                <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <ShieldCheck className="w-3 h-3" />
                  {status}
                </span>
              </div>
            </div>

            {/* Next Date of Subscription */}
            <div className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Next Billing Date
                </span>
                <div className="w-10 h-10 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {loading
                    ? "Loading..."
                    : packageType === "lifetime"
                      ? "Never"
                      : formatDate(subscription?.next_billing_date)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                  {packageType === "lifetime"
                    ? "One-time purchase with lifetime access"
                    : "Automatic renewal date for your active plan"}
                </p>
              </div>
            </div>

            {/* Price in PKR */}
            <div className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Subscription Price
                </span>
                <div className="w-10 h-10 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#254d38] dark:text-emerald-400">
                  {loading ? "Loading..." : `PKR ${pricePkr.toLocaleString("en-PK")}`}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                  {packageType === "monthly"
                    ? "Billed every month"
                    : packageType === "yearly"
                      ? "Billed once per year"
                      : "One-time lifetime fee"}
                </p>
              </div>
            </div>
          </div>

          {/* Facilities Card */}
          <div className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 border-b border-gray-100 dark:border-[#27352d]">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Facilities Provided
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  All features and operational modules included in your DameosPOS subscription
                </p>
              </div>
              <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-300">
                {facilities.length} Included Features
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-6">
              {facilities.map((facility, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-100 dark:border-[#2c3b32]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#254d38] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-snug">
                    {facility}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
