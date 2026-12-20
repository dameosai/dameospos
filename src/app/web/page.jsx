"use client";

import Link from "next/link";
import { ArrowRight, Flame, Sparkles, Clock, Truck } from "lucide-react";
import { WEB_CATEGORIES, WEB_DEALS, WEB_MENU_ITEMS } from "@/components/web/foodData";
import FoodCard from "@/components/web/FoodCard";
import { useWebStore } from "@/components/web/WebShell";

export default function WebHomePage() {
  const { addToCart } = useWebStore();
  const bestSellers = WEB_MENU_ITEMS.filter((i) => i.tag === "Best Seller");

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Banner */}
      <section className="relative bg-[#141416] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d62323] text-white text-[11px] font-extrabold uppercase tracking-widest">
            <Flame className="w-3.5 h-3.5" />
            Freshly Fried &bull; Delivered Hot
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight max-w-2xl">
            Bold Crunch.
            <br />
            <span className="text-[#ff4b4b]">Zero Compromise.</span>
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-lg">
            Signature crispy chicken buckets, double flame zingers, loaded masala fries, and unbeatable family combos across Lahore, Karachi & Islamabad.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/web/menu"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#d62323] hover:bg-[#b81b1b] text-white text-sm font-extrabold shadow-lg transition"
            >
              <span>Order Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/web/deals"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white text-sm font-bold transition"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>View Hot Deals</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-neutral-300">
            <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#ff4b4b]" /> 30–40 min delivery</span>
            <span className="inline-flex items-center gap-1.5"><Truck className="w-4 h-4 text-[#ff4b4b]" /> Free pickup at all branches</span>
          </div>
        </div>
      </section>

      {/* Explore Menu */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Explore Menu</h2>
            <div className="h-1 w-14 bg-[#d62323] rounded-full mt-2" />
          </div>
          <Link href="/web/menu" className="text-xs font-extrabold uppercase tracking-wider text-[#d62323] hover:underline">
            See All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {WEB_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.id === "all" ? "/web/menu" : `/web/menu?category=${cat.id}`}
              className="group flex flex-col items-center gap-2.5 p-3 rounded-3xl bg-white dark:bg-[#17181c] border border-neutral-200 dark:border-neutral-800 hover:border-[#d62323] transition text-center"
            >
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-neutral-100 dark:border-neutral-800 group-hover:border-[#d62323] transition">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
              </div>
              <span className="text-xs font-bold leading-tight">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold">Best Sellers</h2>
          <div className="h-1 w-14 bg-[#d62323] rounded-full mt-2" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestSellers.map((item) => (
            <FoodCard key={item.id} item={item} onAdd={addToCart} />
          ))}
        </div>
      </section>

      {/* Top Deals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Top Deals</h2>
            <div className="h-1 w-14 bg-[#d62323] rounded-full mt-2" />
          </div>
          <Link href="/web/deals" className="text-xs font-extrabold uppercase tracking-wider text-[#d62323] hover:underline">
            All Deals &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WEB_DEALS.map((deal) => (
            <FoodCard key={deal.id} item={deal} onAdd={addToCart} />
          ))}
        </div>
      </section>
    </div>
  );
}
