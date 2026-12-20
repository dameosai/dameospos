"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { WEB_CATEGORIES, WEB_DEALS, WEB_MENU_ITEMS } from "@/components/web/foodData";
import FoodCard from "@/components/web/FoodCard";
import { useWebStore } from "@/components/web/WebShell";

function MenuContent() {
  const params = useSearchParams();
  const initialCat = params.get("category") || "all";
  const [category, setCategory] = useState(initialCat);
  const [query, setQuery] = useState("");
  const { addToCart } = useWebStore();

  const allItems = useMemo(() => [...WEB_MENU_ITEMS, ...WEB_DEALS], []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      const matchCat = category === "all" || item.category === category;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [allItems, category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Full Menu</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Freshly cooked burgers, buckets, wraps, fries, and family deals.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search burgers, buckets, wraps..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17181c] text-sm focus:outline-none focus:border-[#d62323]"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {WEB_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              category === cat.id
                ? "bg-[#d62323] text-white shadow-sm"
                : "bg-white dark:bg-[#17181c] border border-neutral-200 dark:border-neutral-800 hover:border-[#d62323]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-neutral-500">
          No dishes found matching your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((item) => (
            <FoodCard key={item.id} item={item} onAdd={addToCart} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WebMenuPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-neutral-500">Loading menu...</div>}>
      <MenuContent />
    </Suspense>
  );
}
