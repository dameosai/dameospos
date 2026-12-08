"use client";

import { useState } from "react";
import Header from "@/components/pos/Header";
import ReservationManager from "@/components/pos/ReservationManager";
import ReservationTable from "@/components/pos/ReservationTable";
import { LayoutGrid, TableProperties } from "lucide-react";

export default function ReservationPageClient() {
  const [activeTab, setActiveTab] = useState("table"); // 'table' or 'floor'

  return (
    <div className="flex flex-col h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 overflow-hidden font-sans select-none transition-colors duration-200">
      {/* Top Header */}
      <Header />

      {/* Subheader View Mode Switcher */}
      <div className="bg-white dark:bg-[#161d19] border-b border-gray-200/80 dark:border-[#27352d] px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">View Mode:</span>
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-[#1e2722] p-0.5 rounded-xl border border-gray-200/80 dark:border-[#27352d]">
            <button
              type="button"
              onClick={() => setActiveTab("table")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                activeTab === "table"
                  ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <TableProperties className="w-3.5 h-3.5" />
              <span>Reservation Table</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("floor")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                activeTab === "floor"
                  ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Floor Plan Grid</span>
            </button>
          </div>
        </div>

        <span className="text-[11px] text-gray-400 dark:text-gray-500">
          Showing real-time seating and bookings
        </span>
      </div>

      {/* Main Section */}
      <main className="flex-1 overflow-y-auto p-6">
        {activeTab === "table" ? (
          <div className="max-w-7xl mx-auto">
            <ReservationTable />
          </div>
        ) : (
          <ReservationManager />
        )}
      </main>
    </div>
  );
}
