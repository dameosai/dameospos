"use client";

import { ShoppingCart, Utensils, CalendarDays, History, BarChart3 } from "lucide-react";

const MODULES = [
  { name: "POS Terminal", icon: ShoppingCart },
  { name: "Kitchen Display", icon: Utensils },
  { name: "Floor & Tables", icon: CalendarDays },
  { name: "Audit History", icon: History },
  { name: "Admin Analytics", icon: BarChart3 },
];

export default function PartnerStrip() {
  const items = [...MODULES, ...MODULES];

  return (
    <section className="bg-white border-y border-gray-100 py-7 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent z-10" />

        <div className="flex w-max items-center gap-8 sm:gap-12 animate-[partner-marquee_22s_linear_infinite] hover:[animation-play-state:paused]">
          {items.map(({ name, icon: Icon }, idx) => (
            <div
              key={`${name}-${idx}`}
              className="flex items-center gap-2.5 text-gray-400 hover:text-gray-700 transition-colors shrink-0"
            >
              <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold tracking-tight whitespace-nowrap">
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes partner-marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
