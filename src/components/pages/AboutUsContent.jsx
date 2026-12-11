import Link from "next/link";
import {
  ShoppingCart,
  Utensils,
  CalendarDays,
  History,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const MODULES = [
  { name: "POS Terminal", icon: ShoppingCart },
  { name: "Kitchen Display", icon: Utensils },
  { name: "Floor & Tables", icon: CalendarDays },
  { name: "Audit History", icon: History },
  { name: "Admin Analytics", icon: BarChart3 },
];

const STATS = [
  { value: "150+", label: "Active Outlets" },
  { value: "PKR 45M+", label: "Monthly Volume" },
  { value: "98%", label: "Customer Retention" },
  { value: "100%", label: "Immutable Audit Trail" },
];

const PRINCIPLES = [
  {
    title: "Integrity in Every Ticket",
    desc: "Every order, void, and shift handoff is logged automatically with zero manual guesswork.",
  },
  {
    title: "Innovation That Drives Growth",
    desc: "We build fast, intuitive POS and KDS tools that help cafes and restaurants turn tables faster.",
  },
  {
    title: "Security You Can Trust",
    desc: "Role-based access controls and clear operational boundaries protect your revenue and staff.",
  },
];

const TEAM = [
  { name: "Talha Abdullah Bangyal", role: "Founder & CEO, DameosAI", initials: "TB", bg: "bg-orange-100 text-orange-700" },
  { name: "Ayesha Khan", role: "Head of Product, DameosPOS", initials: "AK", bg: "bg-emerald-100 text-emerald-700" },
  { name: "Tariq Mahmood", role: "Lead Systems Architect", initials: "TM", bg: "bg-amber-100 text-amber-700" },
];

const RECENT_TX = [
  { title: "Table 04 • Dine-In", amount: "PKR 12,500", status: "Paid" },
  { title: "Counter #02 • Takeaway", amount: "PKR 6,800", status: "Paid" },
  { title: "Table 11 • Dine-In", amount: "PKR 3,900", status: "Paid" },
];

export default function AboutUsContent() {
  return (
    <div className="space-y-20">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold uppercase tracking-wider">
              About Us
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
              Redefining the Future of Dining Ops
            </h1>
            <p className="text-base text-gray-600 leading-relaxed max-w-xl">
              DameosPOS by DameosAI currently provides two specialized POS systems:{" "}
              <strong>POS for Cafe</strong> (ordering, Kitchen Display &amp; floor management) and{" "}
              <strong>POS for General Store</strong> (fast retail checkout, inventory &amp; PKR
              analytics).
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/cafe-demo/pos/pos"
                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition-colors"
              >
                Try Cafe Demo <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pages/contact"
                className="px-6 py-3 rounded-full bg-white border border-gray-200 hover:border-orange-300 text-gray-800 text-sm font-semibold transition-colors"
              >
                Contact Sales
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl bg-gradient-to-br from-[#fff3e8] via-white to-orange-50 border border-orange-100 p-6 sm:p-8 shadow-sm">
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500">Daily Revenue (PKR)</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    +18.4%
                  </span>
                </div>
                <div className="text-3xl font-extrabold text-gray-900">PKR 390,000</div>
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-gray-100 text-xs">
                  <div>
                    <p className="text-gray-400">Orders</p>
                    <p className="font-bold text-gray-900">142</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Avg Ticket</p>
                    <p className="font-bold text-gray-900">PKR 2,745</p>
                  </div>
                  <div>
                    <p className="text-gray-400">KDS Sync</p>
                    <p className="font-bold text-emerald-600">Live</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Module Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Built for Modern Hospitality Teams
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {MODULES.map(({ name, icon: Icon }) => (
            <div
              key={name}
              className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl bg-white border border-gray-200/80 text-gray-700 shadow-2xs"
            >
              <Icon className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-sm font-semibold">{name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Bento Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-[#fff8f4] border border-orange-100 rounded-3xl p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-gray-900">
                Unified POS &amp; Kitchen Coordination
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Every order placed at the counter or tableside routes directly to the Kitchen
                Display System with real-time status updates.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200/70 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
                <span>Order #1048 • Table 06</span>
                <span className="text-orange-600">Preparing</span>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-gray-900">
                <span>2x Avocado Bowl, 1x Matcha Latte</span>
                <span>PKR 9,600</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-6">
            <div className="bg-white border border-gray-200/80 rounded-3xl p-8 flex items-center justify-between shadow-xs">
              <div>
                <div className="text-3xl font-extrabold text-gray-900">150+</div>
                <p className="text-sm text-gray-500 mt-1">Cafes &amp; Restaurants Powered</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold">
                Growing Daily
              </span>
            </div>

            <div className="bg-white border border-gray-200/80 rounded-3xl p-8 space-y-4 shadow-xs">
              <p className="text-sm text-gray-600 leading-relaxed">
                We&apos;re a team of engineers, hospitality operators, and designers on a mission to
                make restaurant technology effortless, transparent, and built for local businesses.
              </p>
              <Link
                href="/pages/blogs"
                className="inline-block text-xs font-bold text-orange-600 hover:underline"
              >
                Read our latest insights &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Stats Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-xl space-y-2">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Powering Growth for Businesses Everywhere
          </h2>
          <p className="text-sm text-gray-600">
            Reliable numbers across every shift, outlet, and dining floor.
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-3xl border border-gray-200/80 p-6 shadow-xs"
            >
              <div className="text-3xl font-extrabold text-gray-900">{stat.value}</div>
              <p className="text-xs font-medium text-gray-500 mt-1.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Guided by Principles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-xl space-y-2">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Guided by Principles, Driven by Innovation
          </h2>
          <p className="text-sm text-gray-600">
            Everything we ship is designed to remove friction from busy dining rooms.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRINCIPLES.map((item, idx) => (
            <div
              key={item.title}
              className="bg-white rounded-3xl border border-gray-200/80 p-6 shadow-xs space-y-3"
            >
              <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                {idx === 0 ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : idx === 1 ? (
                  <Sparkles className="w-5 h-5" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
              </div>
              <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Meet the Team */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Meet the People Behind the Vision
          </h2>
          <p className="text-sm text-gray-600">
            Dedicated to building fast, dependable hospitality software.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {TEAM.map((member) => (
            <div
              key={member.name}
              className="bg-white rounded-3xl border border-gray-200/80 p-6 text-center shadow-xs space-y-4"
            >
              <div
                className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-xl font-extrabold ${member.bg}`}
              >
                {member.initials}
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">{member.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#fff3e8] via-[#fff8f4] to-orange-50 border border-orange-100 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Recent Transactions
            </div>
            {RECENT_TX.map((tx) => (
              <div
                key={tx.title}
                className="flex items-center justify-between text-xs py-2 border-b border-gray-100 last:border-0"
              >
                <span className="font-medium text-gray-700">{tx.title}</span>
                <span className="font-bold text-gray-900">{tx.amount}</span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Start Your DameosPOS Journey Today
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-lg">
              Launch your POS terminal, kitchen display, and floor management in minutes with
              transparent PKR plans.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/#pricing"
                className="px-6 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition-colors"
              >
                View Pricing
              </Link>
              <Link
                href="/pages/contact"
                className="px-6 py-3 rounded-full bg-white border border-gray-200 hover:border-orange-300 text-gray-800 text-sm font-semibold transition-colors"
              >
                Talk to Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
