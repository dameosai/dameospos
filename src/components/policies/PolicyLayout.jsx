import Link from "next/link";

const POLICY_LINKS = [
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms & Conditions", href: "/policies/terms" },
  { label: "Cookie Policy", href: "/policies/cookies" },
  { label: "Data Deletion / Privacy Request", href: "/policies/privacy-request" },
];

export default function PolicyLayout({ badge, title, subtitle, lastUpdated, children }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold uppercase tracking-wider mb-3">
          {badge}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-base text-gray-600 leading-relaxed">{subtitle}</p>
        )}
        {lastUpdated && (
          <p className="mt-2 text-xs text-gray-500">Last updated: {lastUpdated}</p>
        )}
      </div>

      {/* Quick Policy Navigation */}
      <nav
        aria-label="Policy Navigation"
        className="flex flex-wrap gap-2 mb-10 pb-6 border-b border-gray-200"
      >
        {POLICY_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-700 hover:border-orange-300 hover:text-orange-600 transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-10 space-y-8 text-sm sm:text-base text-gray-700 leading-relaxed">
        {children}
      </div>
    </div>
  );
}
