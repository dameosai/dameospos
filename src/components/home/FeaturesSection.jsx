import Link from "next/link";
import { ArrowRight, BarChart2, UtensilsCrossed } from "lucide-react";

export default function FeaturesSection() {
  return (
    <section id="features" className="bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-500 mb-2">
              ● Our Features
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 leading-tight max-w-md">
              Explore Our Powerful{" "}
              <span className="text-gray-400 font-bold">Features Today</span>
            </h2>
          </div>

          <div className="max-w-sm space-y-4">
            <p className="text-sm text-gray-500 leading-relaxed">
              Manage dine-in, takeaway, kitchen prep queues, and executive analytics from one
              cohesive workspace built for busy hospitality teams.
            </p>
            <Link
              href="/pos/pos"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold transition-all"
            >
              <span>Learn More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Two Showcase Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Card 1: Admin Dashboard Preview */}
          <Link
            href="/admin/dashboard"
            className="group rounded-3xl bg-[#f8f9fa] border border-gray-100 p-6 sm:p-8 hover:border-orange-200 hover:shadow-md transition-all flex flex-col justify-between"
          >
            {/* Visual UI Mockup */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs mb-6 overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-orange-500" />
                  <span className="text-xs font-bold text-gray-800">Admin Sales Analytics</span>
                </div>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                  Live Sync
                </span>
              </div>

              <div className="grid grid-cols-12 gap-3 items-center">
                {/* Bar Chart */}
                <div className="col-span-7 bg-gray-50 rounded-xl p-3">
                  <div className="text-[10px] text-gray-400 mb-2">Daily Revenue</div>
                  <div className="flex items-end gap-1.5 h-20">
                    {[42, 68, 52, 85, 64, 94, 76].map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col justify-end h-full">
                        <div
                          className={`rounded-t-md ${
                            i === 5 ? "bg-orange-500" : "bg-emerald-500/80"
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Donut Summary */}
                <div className="col-span-5 bg-gray-50 rounded-xl p-3 flex flex-col items-center justify-center">
                  <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
                    <circle
                      cx="32"
                      cy="32"
                      r="22"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="8"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="22"
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="8"
                      strokeDasharray="88 138"
                      strokeLinecap="round"
                      transform="rotate(-90 32 32)"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="22"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="8"
                      strokeDasharray="36 138"
                      strokeDashoffset="-92"
                      strokeLinecap="round"
                      transform="rotate(-90 32 32)"
                    />
                  </svg>
                  <span className="text-[10px] font-semibold text-gray-600 mt-1">
                    64% Dine-In
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                Dashboard to monitor your business sales from anywhere
              </h3>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                Track daily revenue, category breakdowns, staff activity, and menu performance in
                real time from any desktop or tablet.
              </p>
            </div>
          </Link>

          {/* Card 2: POS & Kitchen Routing Preview */}
          <Link
            href="/pos/pos"
            className="group rounded-3xl bg-[#f8f9fa] border border-gray-100 p-6 sm:p-8 hover:border-orange-200 hover:shadow-md transition-all flex flex-col justify-between"
          >
            {/* Visual UI Mockup */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs mb-6 overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-gray-800">POS Catalog &amp; Modifiers</span>
                </div>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-orange-50 text-orange-600">
                  Table 04
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7 grid grid-cols-2 gap-2">
                  {[
                    { name: "Avocado Bowl", price: "$14.00", tag: "Popular" },
                    { name: "Herb Salmon", price: "$24.50", tag: "Chef Pick" },
                    { name: "Matcha Latte", price: "$6.50", tag: "Drink" },
                    { name: "Truffle Fries", price: "$9.00", tag: "Side" },
                  ].map((dish) => (
                    <div
                      key={dish.name}
                      className="rounded-xl border border-gray-100 bg-gray-50 p-2.5"
                    >
                      <div className="text-[9px] text-orange-500 font-semibold">{dish.tag}</div>
                      <div className="text-[11px] font-bold text-gray-800 truncate">{dish.name}</div>
                      <div className="text-[11px] font-semibold text-gray-500 mt-0.5">
                        {dish.price}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="sm:col-span-5 rounded-xl bg-gray-900 text-white p-3 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] text-gray-400">Active Ticket</div>
                    <div className="text-xs font-bold mt-0.5">3 Items · Dine-In</div>
                    <div className="text-[10px] text-emerald-400 mt-1">
                      + Extra dressing, No ice
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-800 flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">Total</span>
                    <span className="text-sm font-extrabold">$45.00</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                More efficient customer ordering and kitchen monitoring
              </h3>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                Capture custom modifiers, assign dining tables, and route tickets directly to the
                Kitchen Display System with live prep timers.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
