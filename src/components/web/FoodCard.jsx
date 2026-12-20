"use client";

import { Plus, Flame } from "lucide-react";

export default function FoodCard({ item, onAdd }) {
  return (
    <article className="group flex flex-col bg-white dark:bg-[#17181c] border border-neutral-200/80 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#d62323]/40 transition">
      <div className="relative aspect-[4/3] bg-neutral-100 dark:bg-neutral-900 overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        {(item.tag || item.badge) && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#d62323] text-white shadow-sm">
            {item.badge || item.tag}
          </span>
        )}
        {item.spicy && (
          <span
            title="Spicy"
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/70 text-amber-400 flex items-center justify-center"
          >
            <Flame className="w-4 h-4" />
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4 gap-2">
        <h3 className="text-base font-extrabold text-neutral-900 dark:text-white leading-snug">
          {item.name}
        </h3>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 flex-1">
          {item.description}
        </p>

        <div className="pt-3 flex items-center justify-between gap-2 mt-auto">
          <div>
            {item.originalPrice && (
              <span className="block text-[11px] line-through text-neutral-400">
                PKR {item.originalPrice.toLocaleString("en-PK")}
              </span>
            )}
            <span className="text-base font-extrabold text-[#d62323]">
              PKR {item.price.toLocaleString("en-PK")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAdd(item)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d62323] hover:bg-[#b81b1b] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}
