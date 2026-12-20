"use client";

import { useMemo, useState } from "react";
import { MapPin, Phone, Clock, Search } from "lucide-react";
import { WEB_BRANCHES } from "@/components/web/foodData";

export default function WebStoresPage() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WEB_BRANCHES;
    return WEB_BRANCHES.filter(
      (b) =>
        b.city.toLowerCase().includes(q) ||
        b.name.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Store Locator</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Find your nearest DameosBites branch across Pakistan.
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or area..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17181c] text-sm focus:outline-none focus:border-[#d62323]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((branch) => (
          <div
            key={branch.id}
            className="p-6 rounded-3xl bg-white dark:bg-[#17181c] border border-neutral-200 dark:border-neutral-800 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#d62323]/10 text-[#d62323] text-[10px] font-extrabold uppercase">
                  {branch.city}
                </span>
                <h2 className="text-lg font-extrabold mt-1.5">{branch.name}</h2>
              </div>
              <MapPin className="w-5 h-5 text-[#d62323] shrink-0" />
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">{branch.address}</p>
            <div className="flex flex-wrap gap-4 text-xs text-neutral-600 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#d62323]" />
                {branch.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#d62323]" />
                {branch.hours}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {branch.services.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-[10px] font-bold"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
