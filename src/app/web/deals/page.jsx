"use client";

import { Sparkles } from "lucide-react";
import { WEB_DEALS } from "@/components/web/foodData";
import FoodCard from "@/components/web/FoodCard";
import { useWebStore } from "@/components/web/WebShell";

export default function WebDealsPage() {
  const { addToCart } = useWebStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl bg-[#141416] text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-amber-400">
            <Sparkles className="w-4 h-4" />
            Limited Time Savings
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Hot Deals & Combos</h1>
          <p className="text-sm text-neutral-300">
            Bigger feasts, smaller prices — save up to PKR 810 on every box.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {WEB_DEALS.map((deal) => (
          <FoodCard key={deal.id} item={deal} onAdd={addToCart} />
        ))}
      </div>
    </div>
  );
}
