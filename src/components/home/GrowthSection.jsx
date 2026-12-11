"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const ACCORDION_ITEMS = [
  {
    title: "Anytime Use, Easy In Management",
    content:
      "Access your POS terminal, kitchen order queue, and admin dashboard from any browser or tablet with instant theme support and zero complex setup.",
  },
  {
    title: "Real-Time Kitchen & Floor Synchronization",
    content:
      "Orders placed at the POS terminal appear immediately on the Kitchen Display System with status tracking from Pending to Cooking to Delivered.",
  },
  {
    title: "Built-In Role & Staff Controls",
    content:
      "Manage cashiers, kitchen staff, and administrators from a centralized directory with profile photos, status toggles, and activity accountability.",
  },
];

const WEEKLY_BARS = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 62 },
  { day: "Wed", value: 54 },
  { day: "Thu", value: 78 },
  { day: "Fri", value: 92 },
  { day: "Sat", value: 100 },
  { day: "Sun", value: 84 },
];

export default function GrowthSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-500 mb-2">
              ● Our Services
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 max-w-lg leading-tight">
              Full Service Business Growth And{" "}
              <span className="text-gray-400 font-bold">Development</span>
            </h2>
          </div>
          <p className="text-sm text-gray-500 max-w-sm leading-relaxed">
            Built to scale from a single dining room to high-volume multi-shift hospitality
            operations.
          </p>
        </div>

        {/* Content Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Accordion */}
          <div className="lg:col-span-6 space-y-3">
            {ACCORDION_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border transition-all ${
                    isOpen
                      ? "bg-[#f8f9fa] border-gray-200 shadow-2xs"
                      : "bg-white border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between text-left gap-4"
                  >
                    <span className="font-bold text-sm sm:text-base text-gray-900">
                      {item.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-gray-500 leading-relaxed">
                      {item.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Weekly Sales Report Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#f8f9fa] rounded-3xl border border-gray-100 p-6 sm:p-8">
              <div className="bg-white rounded-2xl border border-gray-200/70 p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-sm font-bold text-gray-900">Weekly Sales Report</div>
                    <div className="text-xs text-gray-400">Gross order volume by day</div>
                  </div>
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                    +PKR 3,470,000
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2 sm:gap-4 h-44 pt-4">
                  {WEEKLY_BARS.map((bar) => (
                    <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full">
                      <div className="w-full flex-1 flex items-end justify-center">
                        <div
                          className={`w-full max-w-[30px] rounded-t-lg transition-all ${
                            bar.day === "Sat"
                              ? "bg-blue-600"
                              : bar.day === "Fri"
                              ? "bg-blue-500"
                              : "bg-blue-400/75"
                          }`}
                          style={{ height: `${bar.value}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-gray-400">{bar.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
