import Link from "next/link";
import { ArrowUpRight, Building2, GraduationCap, Layers, Sparkles } from "lucide-react";

const SISTER_COMPANIES = [
  {
    name: "DameosPOS",
    tag: "Hospitality & Retail POS",
    description:
      "Two purpose-built POS systems — POS for Cafe (KDS, tables & reservations) and POS for General Store (fast retail checkout, inventory & PKR analytics).",
    href: "/",
    cta: "Explore DameosPOS",
    external: false,
    icon: Layers,
  },
  {
    name: "DameosAI Solutions",
    tag: "AI & Automation",
    description:
      "Custom AI agents, workflow automation, and full-stack cloud software tailored for growing businesses.",
    href: "https://dameosai.com",
    cta: "Visit DameosAI",
    external: true,
    icon: Sparkles,
  },
  {
    name: "StudyBzr",
    tag: "Educational Products",
    description:
      "Educational products, learning resources, and digital academic tools built for students and educators.",
    href: "https://studybzr.com/",
    cta: "Visit StudyBzr",
    external: true,
    icon: GraduationCap,
  },
];

export default function CompaniesContent() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
      {/* Header */}
      <div className="space-y-3 max-w-2xl">
        <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold uppercase tracking-wider">
          Our Ecosystem
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
          Parent &amp; Sister Companies
        </h1>
        <p className="text-base text-gray-600 leading-relaxed">
          DameosPOS is part of the DameosAI ecosystem — building practical software, AI
          automation, and point-of-sale systems for modern businesses.
        </p>
      </div>

      {/* Parent Company */}
      <section className="bg-gradient-to-br from-[#fff8f4] via-white to-orange-50/60 border border-orange-100 rounded-3xl p-8 sm:p-10 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-600">
              <Building2 className="w-4 h-4" />
              <span>Parent Company</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">DameosAI</h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              DameosAI is the parent technology company behind DameosPOS, focused on AI-driven
              business operations, scalable web platforms, and reliable commerce tools.
            </p>
          </div>
          <a
            href="https://dameosai.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition-colors shrink-0 self-start md:self-center"
          >
            <span>Visit dameosai.com</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Sister Companies */}
      <section className="space-y-6">
        <h2 className="text-2xl font-extrabold text-gray-900">Sister Companies &amp; Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SISTER_COMPANIES.map((company) => {
            const Icon = company.icon;
            return (
              <div
                key={company.name}
                className="bg-white rounded-3xl border border-gray-200/80 p-7 shadow-xs flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                      {company.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{company.name}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{company.description}</p>
                </div>

                {company.external ? (
                  <a
                    href={company.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline"
                  >
                    <span>{company.cta}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                ) : (
                  <Link
                    href={company.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline"
                  >
                    <span>{company.cta}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
