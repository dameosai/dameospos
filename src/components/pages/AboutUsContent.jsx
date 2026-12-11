import Link from "next/link";

export default function AboutUsContent() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold uppercase tracking-wider">
          About Us
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900">
          Restaurant &amp; Retail Operations, Built for Speed.
        </h1>
        <p className="text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
          DameosPOS is built by DameosAI to unify point-of-sale ordering, kitchen display
          coordination, floor management, and real-time analytics in one reliable platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-gray-200/80 p-6 shadow-xs space-y-2">
          <h2 className="text-lg font-bold text-gray-900">Unified POS &amp; KDS</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Orders flow straight from the counter or table to the kitchen display with zero paper
            clutter.
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-gray-200/80 p-6 shadow-xs space-y-2">
          <h2 className="text-lg font-bold text-gray-900">Built for Local Growth</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Transparent PKR pricing and multi-outlet reporting designed for cafes, restaurants,
            and general stores.
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-gray-200/80 p-6 shadow-xs space-y-2">
          <h2 className="text-lg font-bold text-gray-900">Audit-Ready Control</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Role-based access, shift tracking, and immutable transaction logs keep every branch
            accountable.
          </p>
        </div>
      </div>

      <div className="bg-[#fff8f4] border border-orange-100 rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-gray-900">Ready to see DameosPOS in action?</h3>
          <p className="text-sm text-gray-600">
            Explore our cafe demo or reach out to our team for a custom walkthrough.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/cafe-demo/pos/pos"
            className="px-5 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition-colors"
          >
            Try Cafe Demo
          </Link>
          <Link
            href="/pages/contact"
            className="px-5 py-2.5 rounded-full bg-white border border-gray-200 hover:border-orange-300 text-gray-800 text-sm font-semibold transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
