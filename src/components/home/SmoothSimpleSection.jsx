import { Zap, ShieldCheck, CalendarCheck2, Plug } from "lucide-react";

const HIGHLIGHTS = [
  {
    title: "Operational Efficiency",
    description:
      "Streamline order taking, split checks, and instant kitchen ticket dispatch in seconds.",
    icon: Zap,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Immutable Audit Logs",
    description:
      "Non-deletable order history records every agent action, table number, and timestamp.",
    icon: ShieldCheck,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Table & Floor Control",
    description:
      "Interactive dining room floor plan for instant seating, reservations, and walk-ins.",
    icon: CalendarCheck2,
    color: "bg-rose-50 text-rose-600",
  },
  {
    title: "Easy To Integrate",
    description:
      "Unified POS, Kitchen Display, and Admin portal running seamlessly on web and tablet.",
    icon: Plug,
    color: "bg-orange-50 text-orange-600",
  },
];

export default function SmoothSimpleSection() {
  return (
    <section id="workflow" className="bg-[#f8f9fa] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Performance Chart Card */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl border border-gray-200/70 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-sm font-bold text-gray-900">Outlet &amp; Table Velocity</div>
                  <div className="text-xs text-gray-400">Live comparison across service shifts</div>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                  Last 7 Days
                </span>
              </div>

              {/* 3 Mini Metric Pills */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="rounded-2xl bg-[#f8f9fa] p-3">
                  <div className="text-[10px] text-gray-400">Lunch Shift</div>
                  <div className="text-base sm:text-lg font-extrabold text-gray-900">PKR 390,000</div>
                </div>
                <div className="rounded-2xl bg-[#f8f9fa] p-3">
                  <div className="text-[10px] text-gray-400">Dinner Shift</div>
                  <div className="text-base sm:text-lg font-extrabold text-gray-900">PKR 790,000</div>
                </div>
                <div className="rounded-2xl bg-[#f8f9fa] p-3">
                  <div className="text-[10px] text-gray-400">Takeaway</div>
                  <div className="text-base sm:text-lg font-extrabold text-gray-900">PKR 267,000</div>
                </div>
              </div>

              {/* Multi-series Line Chart */}
              <svg viewBox="0 0 380 140" className="w-full h-36" aria-hidden="true">
                <line x1="0" y1="25" x2="380" y2="25" stroke="#f3f4f6" strokeWidth="1" />
                <line x1="0" y1="65" x2="380" y2="65" stroke="#f3f4f6" strokeWidth="1" />
                <line x1="0" y1="105" x2="380" y2="105" stroke="#f3f4f6" strokeWidth="1" />
                <path
                  d="M10 108 L 70 86 L 135 92 L 200 54 L 265 62 L 330 28 L 370 22"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M10 118 L 70 100 L 135 76 L 200 84 L 265 44 L 330 50 L 370 34"
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M10 124 L 70 115 L 135 104 L 200 96 L 265 82 L 330 74 L 370 64"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex justify-between text-[11px] text-gray-400 mt-2 px-1">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
          </div>

          {/* Right: Title + 2x2 Feature Grid */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-500 mb-2">
                ● Why DameosPOS
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
                Smooth And Simple
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {HIGHLIGHTS.map(({ title, description, icon: Icon, color }) => (
                <div
                  key={title}
                  className="bg-white rounded-2xl p-5 border border-gray-100 shadow-2xs space-y-3"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-gray-900">{title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
