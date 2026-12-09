import Link from "next/link";
import { Star, TrendingUp, ArrowRight, Utensils, ShoppingBag, LayoutGrid } from "lucide-react";

export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-br from-[#fff9f5] via-[#fff2ea] to-[#ffe6d6] pt-10 pb-16 sm:pt-14 sm:pb-24"
    >
      {/* Subtle decorative glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-orange-200/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-orange-200/70 text-[11px] font-semibold tracking-wider uppercase text-orange-600 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              Sajiwa Dining Operations
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] font-extrabold tracking-tight text-gray-900 leading-[1.08]">
              Restaurant Growth,{" "}
              <span className="text-gray-400 font-bold">Simplified.</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 max-w-md leading-relaxed">
              All the features you need in one App — unifying POS ordering, live Kitchen Display,
              table reservations, and executive analytics.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/pos/pos"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-sm transition-all"
              >
                <span>Launch POS Terminal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/admin/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-gray-50 text-gray-800 border border-gray-200 text-sm font-semibold shadow-xs transition-all"
              >
                <span>Admin Portal</span>
              </Link>
            </div>

            {/* Bottom-Left Dual Mini Cards (matching reference) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4">
              {/* Mini Analytics Card */}
              <div className="bg-white/95 backdrop-blur rounded-2xl p-4 border border-orange-100/80 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-gray-500">Daily Revenue</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <TrendingUp className="w-3 h-3" />
                    +18.4%
                  </span>
                </div>
                <div className="text-xl font-bold text-gray-900">$1,402</div>
                <svg viewBox="0 0 180 44" className="w-full h-10 mt-2" aria-hidden="true">
                  <defs>
                    <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 34 Q 25 28, 45 30 T 90 18 T 135 22 T 180 8 L 180 44 L 0 44 Z"
                    fill="url(#heroSpark)"
                  />
                  <path
                    d="M0 34 Q 25 28, 45 30 T 90 18 T 135 22 T 180 8"
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Mini Rating Card */}
              <div className="bg-white/95 backdrop-blur rounded-2xl p-4 border border-orange-100/80 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gray-900 text-white text-[10px] font-bold flex items-center justify-center">
                    ★
                  </span>
                  <span className="text-xs font-semibold text-gray-800">Rating &amp; Review</span>
                </div>
                <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                  Fast table turnarounds and zero missed kitchen tickets across peak shifts.
                </p>
                <div className="flex items-center gap-1.5 mt-3">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span className="text-2xl font-extrabold text-gray-900">4.9</span>
                  <span className="text-xs text-gray-400 ml-1">/ 5.0</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Desktop Dashboard + Mobile App Preview */}
          <div className="lg:col-span-7 relative">
            <div className="relative mx-auto max-w-2xl lg:max-w-none">
              {/* Desktop Dashboard Frame */}
              <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xl overflow-hidden">
                {/* Browser Top Bar */}
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-semibold text-gray-700">
                      DameosPOS Dashboard
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-400 hidden sm:inline">
                    Live Kitchen &amp; Floor Sync
                  </span>
                </div>

                {/* Dashboard Body */}
                <div className="grid grid-cols-12 min-h-[300px] sm:min-h-[340px]">
                  {/* Dark Mini Sidebar */}
                  <div className="hidden sm:flex col-span-3 bg-[#15181c] text-gray-300 p-4 flex-col justify-between">
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-white mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-orange-500" />
                        DameosPOS
                      </div>
                      <div className="px-2.5 py-1.5 rounded-lg bg-orange-500/20 text-orange-400 text-[11px] font-semibold flex items-center gap-2">
                        <LayoutGrid className="w-3.5 h-3.5" />
                        Dashboard
                      </div>
                      <div className="px-2.5 py-1.5 rounded-lg text-[11px] text-gray-400 flex items-center gap-2">
                        <ShoppingBag className="w-3.5 h-3.5" />
                        POS Orders
                      </div>
                      <div className="px-2.5 py-1.5 rounded-lg text-[11px] text-gray-400 flex items-center gap-2">
                        <Utensils className="w-3.5 h-3.5" />
                        Kitchen KDS
                      </div>
                    </div>
                    <div className="text-[10px] text-gray-500">v2.4 · Online</div>
                  </div>

                  {/* Main Preview Canvas */}
                  <div className="col-span-12 sm:col-span-9 p-4 sm:p-5 bg-[#fafafa] space-y-4">
                    {/* KPI Row */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-2xs">
                        <div className="text-[10px] text-gray-400">Active Orders</div>
                        <div className="text-lg sm:text-xl font-bold text-gray-900 mt-0.5">342</div>
                        <div className="text-[10px] text-emerald-600 font-medium">+12% today</div>
                      </div>
                      <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-2xs">
                        <div className="text-[10px] text-gray-400">Total Sales</div>
                        <div className="text-lg sm:text-xl font-bold text-gray-900 mt-0.5">$1,402</div>
                        <div className="text-[10px] text-emerald-600 font-medium">+18% vs avg</div>
                      </div>
                      <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-2xs">
                        <div className="text-[10px] text-gray-400">Tables Seated</div>
                        <div className="text-lg sm:text-xl font-bold text-gray-900 mt-0.5">18 / 22</div>
                        <div className="text-[10px] text-orange-500 font-medium">4 available</div>
                      </div>
                    </div>

                    {/* Chart Card */}
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-2xs">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="text-xs font-bold text-gray-800">Sales Overview</div>
                          <div className="text-[10px] text-gray-400">Dine-in vs Takeaway</div>
                        </div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-orange-50 text-orange-600">
                          This Week
                        </span>
                      </div>
                      <svg viewBox="0 0 320 95" className="w-full h-24" aria-hidden="true">
                        <line x1="0" y1="20" x2="320" y2="20" stroke="#f3f4f6" strokeWidth="1" />
                        <line x1="0" y1="50" x2="320" y2="50" stroke="#f3f4f6" strokeWidth="1" />
                        <line x1="0" y1="80" x2="320" y2="80" stroke="#f3f4f6" strokeWidth="1" />
                        <path
                          d="M0 72 C 45 65, 75 38, 120 42 C 165 46, 195 22, 240 28 C 275 32, 295 14, 320 12"
                          fill="none"
                          stroke="#f97316"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M0 80 C 50 78, 85 58, 130 62 C 175 66, 205 45, 250 48 C 280 50, 300 36, 320 34"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Mobile POS Frame (responsive: overlaps bottom-left on sm+, tucked below on xs) */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:left-4 w-full sm:w-56 bg-gray-900 rounded-[1.75rem] p-2 shadow-2xl border border-gray-800">
                <div className="bg-white rounded-[1.35rem] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-900">Mobile POS</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 font-semibold">
                      Live
                    </span>
                  </div>
                  <div className="rounded-xl bg-orange-50/70 p-2.5">
                    <div className="text-[10px] text-gray-500">Order #1042 · Table 06</div>
                    <div className="text-base font-extrabold text-gray-900 mt-0.5">$84.50</div>
                  </div>
                  <div className="space-y-1.5 text-[10px] text-gray-600">
                    <div className="flex justify-between">
                      <span>2× Matcha Bowl</span>
                      <span className="font-semibold text-gray-900">$28.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>1× Grilled Salmon</span>
                      <span className="font-semibold text-gray-900">$32.50</span>
                    </div>
                  </div>
                  <Link
                    href="/pos/pos"
                    className="block w-full text-center py-1.5 rounded-lg bg-gray-900 text-white text-[10px] font-semibold"
                  >
                    Send to Kitchen
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
