"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";

const PLANS = [
  {
    name: "Starter",
    monthly: 5500,
    yearly: 4400,
    bg: "bg-[#f3f9ed]",
    badge: null,
    checkColor: "text-emerald-600",
    ctaHref: "mailto:hello@dameosai.com?subject=Purchase%20DameosPOS%20Starter%20Plan",
    ctaLabel: "Choose Starter",
  },
  {
    name: "Business",
    monthly: 8500,
    yearly: 6800,
    bg: "bg-[#eef6fd]",
    badge: "Most Popular",
    checkColor: "text-sky-600",
    ctaHref: "mailto:hello@dameosai.com?subject=Purchase%20DameosPOS%20Business%20Plan",
    ctaLabel: "Choose Business",
  },
  {
    name: "Enterprise",
    monthly: 14000,
    yearly: 11200,
    bg: "bg-[#fff8eb]",
    badge: null,
    checkColor: "text-amber-600",
    ctaHref: "mailto:hello@dameosai.com?subject=Purchase%20DameosPOS%20Enterprise%20Plan",
    ctaLabel: "Choose Enterprise",
  },
];

const FEATURE_ROWS = [
  { label: "Unlimited Transactions", values: [true, true, true] },
  { label: "Kitchen Display (KDS)", values: [true, true, true] },
  { label: "Export & Receipts", values: [true, true, true] },
  { label: "Table Floor Plan", values: [true, true, true] },
  { label: "Immutable Audit History", values: [true, true, true] },
  { label: "Employee Management", values: [false, true, true] },
  { label: "Menu & Category Controls", values: [false, true, true] },
  { label: "Multi-Outlet Analytics", values: [false, false, true] },
];

export default function PricingSection() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-500 mb-2">
              ● Pricing
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 max-w-md leading-tight">
              Smart Packages for Your Business Growth
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <p className="text-sm text-gray-500 max-w-xs sm:text-right">
              Launch every module instantly or scale your hospitality group with unified analytics.
            </p>
            <div className="inline-flex items-center gap-2 bg-gray-100 p-1 rounded-full self-start sm:self-end">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  !annual ? "bg-gray-900 text-white shadow-xs" : "text-gray-600"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  annual ? "bg-gray-900 text-white shadow-xs" : "text-gray-600"
                }`}
              >
                Yearly <span className="text-orange-400 ml-1">-20%</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Cards (visible < md) */}
        <div className="grid grid-cols-1 gap-5 md:hidden">
          {PLANS.map((plan, planIdx) => (
            <div
              key={plan.name}
              className={`${plan.bg} rounded-3xl p-6 border border-gray-200/60 space-y-5`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-gray-900">{plan.name}</h3>
                {plan.badge && (
                  <span className="px-2.5 py-1 rounded-full bg-orange-500 text-white text-[10px] font-bold">
                    {plan.badge}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-gray-900">
                  PKR {(annual ? plan.yearly : plan.monthly).toLocaleString("en-US")}
                </span>
                <span className="text-xs text-gray-500">/month</span>
              </div>
              <ul className="space-y-2.5">
                {FEATURE_ROWS.map((row) => {
                  const enabled = row.values[planIdx];
                  return (
                    <li key={row.label} className="flex items-center gap-2.5 text-xs text-gray-700">
                      {enabled ? (
                        <Check className={`w-4 h-4 shrink-0 ${plan.checkColor}`} />
                      ) : (
                        <Minus className="w-4 h-4 shrink-0 text-gray-300" />
                      )}
                      <span className={enabled ? "font-medium" : "text-gray-400"}>
                        {row.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <a
                href={plan.ctaHref}
                className="block w-full text-center py-2.5 rounded-full bg-gray-900 text-white text-xs font-semibold"
              >
                {plan.ctaLabel}
              </a>
            </div>
          ))}
        </div>

        {/* Desktop Comparison Table (visible md+) */}
        <div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-100 shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="p-6 bg-[#f8f9fa] w-1/3 align-bottom">
                  <span className="text-sm font-bold text-gray-500">Included Capabilities</span>
                </th>
                {PLANS.map((plan) => (
                  <th
                    key={plan.name}
                    className={`p-6 ${plan.bg} text-center relative align-top w-2/9`}
                  >
                    {plan.badge && (
                      <span className="inline-block mb-2 px-2.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold">
                        {plan.badge}
                      </span>
                    )}
                    <div className="text-sm font-bold text-gray-800">{plan.name}</div>
                    <div className="mt-3 flex items-baseline justify-center gap-1">
                      <span className="text-3xl font-extrabold text-gray-900">
                        PKR {(annual ? plan.yearly : plan.monthly).toLocaleString("en-US")}
                      </span>
                      <span className="text-xs font-medium text-gray-500">/month</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {FEATURE_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-gray-50/40">
                  <td className="px-6 py-4 bg-[#f8f9fa] text-sm font-medium text-gray-700">
                    {row.label}
                  </td>
                  {PLANS.map((plan, idx) => {
                    const enabled = row.values[idx];
                    return (
                      <td key={plan.name} className={`px-6 py-4 ${plan.bg} text-center`}>
                        {enabled ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white shadow-2xs">
                            <Check className={`w-3.5 h-3.5 ${plan.checkColor}`} />
                          </span>
                        ) : (
                          <Minus className="w-4 h-4 text-gray-300 mx-auto" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td className="p-6 bg-[#f8f9fa]" />
                {PLANS.map((plan) => (
                  <td key={plan.name} className={`p-6 ${plan.bg} text-center`}>
                    <a
                      href={plan.ctaHref}
                      className="inline-block px-5 py-2 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold transition-colors"
                    >
                      {plan.ctaLabel}
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
