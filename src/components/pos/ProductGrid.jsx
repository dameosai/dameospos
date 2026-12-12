"use client";

import { useState, useEffect, useMemo } from "react";
import { LayoutGrid, List, Search } from "lucide-react";
import CategoryFilter from "./CategoryFilter";
import ProductCard from "./ProductCard";
import {
  INITIAL_MENU_PRODUCTS,
  INITIAL_MENU_CATEGORIES,
  MENU_UPDATED_EVENT,
  getStoredProducts,
  getStoredCategories,
} from "@/components/admin/menuStore";

export const INITIAL_PRODUCTS = INITIAL_MENU_PRODUCTS;
const viewKey = "dameospos.pos.productView";
const views = [
  { name: "Card", icon: LayoutGrid },
  { name: "List", icon: List },
];

export default function ProductGrid({ onAddToCart }) {
  const [view, setView] = useState("Card");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Show all");
  const [products, setProducts] = useState(INITIAL_MENU_PRODUCTS);
  const [storedCategories, setStoredCategories] = useState(
    INITIAL_MENU_CATEGORIES
  );

  useEffect(() => {
    let cancelled = false;

    const syncMenu = () => {
      if (!cancelled) {
        setProducts(getStoredProducts());
        setStoredCategories(getStoredCategories());
      }
    };

    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        if (localStorage.getItem(viewKey) === "List") setView("List");
      } catch {
        // Browser storage may be unavailable on a shared terminal.
      }
      syncMenu();
    });

    window.addEventListener(MENU_UPDATED_EVENT, syncMenu);
    window.addEventListener("storage", syncMenu);

    return () => {
      cancelled = true;
      window.removeEventListener(MENU_UPDATED_EVENT, syncMenu);
      window.removeEventListener("storage", syncMenu);
    };
  }, []);

  const categoryNames = useMemo(
    () => ["Show all", ...storedCategories.map((c) => c.name)],
    [storedCategories]
  );

  const activeCategory = categoryNames.includes(selectedCategory)
    ? selectedCategory
    : "Show all";

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "Show all" || product.category === activeCategory;
      const matchesSearch =
        (product.name || "").toLowerCase().includes(q) ||
        (product.description || "").toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-6 bg-white dark:bg-[#121815] transition-colors duration-200">
      {/* Top row: Title and Search bar */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h1 className="mr-auto text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
          Product
        </h1>

        <div role="group" aria-label="Product view" className="flex gap-1 rounded-xl bg-[#f4f5f7] dark:bg-[#1e2722] p-1">
          {views.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              aria-pressed={view === name}
              onClick={() => {
                setView(name);
                try {
                  localStorage.setItem(viewKey, name);
                } catch {
                  // Switching views still works without storage.
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-200 dark:hover:bg-[#304237] aria-pressed:bg-[#254d38] aria-pressed:text-white dark:aria-pressed:bg-[#32684b] dark:aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-emerald-500"
            >
              <Icon className="size-4" aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>

        <div className="relative grow basis-44 max-w-full sm:max-w-64">
          <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search products"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-full pl-9 pr-4 py-2 text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 focus:bg-white dark:focus:bg-[#161d19] transition"
          />
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="mb-5">
        <CategoryFilter
          categories={categoryNames}
          selectedCategory={activeCategory}
          onSelectCategory={setSelectedCategory}
        />
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500 dark:text-gray-400">
            <p className="text-base font-medium">
              No dishes found matching your criteria
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Try searching for another keyword or change category
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Show all");
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#254d38] dark:text-emerald-400 border border-[#254d38] dark:border-emerald-500 rounded-xl hover:bg-[#f0f7f3] dark:hover:bg-[#1a2b22] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className={view === "List" ? "@container flex flex-col gap-2 pb-8" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-8"}>
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                list={view === "List"}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
