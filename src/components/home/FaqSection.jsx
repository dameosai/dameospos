"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

const CATEGORIES = ["General", "POS & Kitchen", "Reservations", "Admin & Audit"];

const FAQ_DATA = {
  General: [
    {
      q: "What are the common features of the DameosPOS system?",
      a: "DameosPOS unifies a Point-of-Sale terminal, live Kitchen Display System (KDS), interactive table reservations & floor plan, immutable audit history, and an executive Admin Analytics portal.",
    },
    {
      q: "How does DameosPOS help in managing orders?",
      a: "Orders flow directly from the POS catalog to the Kitchen Display with live status transitions (Pending, Cooking, Delivered/Sent), prep timers, and printable POS and kitchen receipts.",
    },
    {
      q: "Can DameosPOS run on tablets and desktop browsers?",
      a: "Yes. Every screen is built with responsive Tailwind CSS layouts so cashiers, kitchen staff, and managers can operate smoothly on desktops, tablets, and mobile devices.",
    },
    {
      q: "What about order auditability and accountability?",
      a: "Every completed order is recorded in the non-deletable Audit History log with the responsible agent ID, table number, itemized breakdown, and exact timestamps.",
    },
  ],
  "POS & Kitchen": [
    {
      q: "Does the POS support item customizations and modifiers?",
      a: "Yes. Cashiers can open the Item Customization Modal to attach modifiers, dietary notes, and special kitchen instructions to any dish before sending the ticket.",
    },
    {
      q: "How do kitchen staff track preparation times?",
      a: "The Kitchen Display (/kitchen/orders) includes live order timers, status filters, and one-click stage progression so nothing gets lost during rush hours.",
    },
  ],
  Reservations: [
    {
      q: "How does the dining room floor plan work?",
      a: "Front-of-house staff can view live table availability on the interactive floor plan (/pos/reservation), manage upcoming bookings, and seat walk-in guests immediately.",
    },
    {
      q: "Can reservations link directly to POS table selection?",
      a: "Yes. Table numbers are shared across Reservations and the POS Terminal so orders stay tied to the right table from seating to checkout.",
    },
  ],
  "Admin & Audit": [
    {
      q: "What analytics are included in the Admin Portal?",
      a: "The Admin Dashboard (/admin/dashboard) provides KPI stat cards, sales trend charts, category donut breakdowns, menu management, and staff/user directories.",
    },
    {
      q: "Can managers add or update menu items anytime?",
      a: "Yes. Use /admin/menu to create categories, add new dishes, update pricing, and organize your catalog in real time.",
    },
  ],
};

export default function FaqSection() {
  const [activeCategory, setActiveCategory] = useState("General");
  const [openIndex, setOpenIndex] = useState(0);

  const items = FAQ_DATA[activeCategory] || [];

  return (
    <section id="faq" className="bg-[#f8f9fa] py-16 sm:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-gray-200/70 p-6 sm:p-10 lg:p-12 shadow-xs">
          {/* Header */}
          <div className="text-center space-y-3 mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
              ● Got Questions?
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
              Frequently Asked Questions
            </h2>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    setOpenIndex(0);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-gray-900 text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Accordion List */}
          <div className="divide-y divide-gray-100">
            {items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-bold text-sm sm:text-base text-gray-900">{item.q}</span>
                    <span className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                      {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-gray-500 leading-relaxed pr-8">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
