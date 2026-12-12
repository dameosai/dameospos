"use client";

import Image from "next/image";
import { ShoppingCart } from "lucide-react";

export default function ProductCard({ product, onAddToCart, list = false }) {
  const isSoldOut = product.status === "Sold out";

  // Badge background color helper
  const getBadgeStyle = (status) => {
    switch (status) {
      case "Sold out":
        return "bg-[#d94841] text-white";
      case "Last 5 items":
        return "bg-[#eab308] text-white";
      case "Available":
      default:
        return "bg-[#22c55e] text-white";
    }
  };

  return (
    <div className={`bg-[#fbfbfa] dark:bg-[#18201c] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-3 flex hover:shadow-md dark:hover:border-emerald-700/50 transition-all duration-200 group ${list ? "items-center gap-3" : "flex-col justify-between"}`}>
      {/* Top Image area with status badge */}
      <div className={`relative rounded-xl bg-gray-100/70 dark:bg-[#111714] overflow-hidden flex items-center justify-center ${list ? "size-14 shrink-0 @lg:size-16" : "w-full aspect-square p-3"}`}>
        {/* Status Badge */}
        {!list && <span
          className={`absolute top-2.5 left-2.5 z-10 text-[11px] font-medium px-2.5 py-0.5 rounded-full shadow-xs ${getBadgeStyle(
            product.status
          )}`}
        >
          {product.status}
        </span>}

        {/* Dish image */}
        <Image
          src={product.image}
          alt={product.name}
          width={list ? 64 : 240}
          height={list ? 64 : 240}
          unoptimized
          className={`w-full h-full object-cover ${list ? "" : "rounded-full"} shadow-sm group-hover:scale-105 transition-transform duration-300 ${
            isSoldOut ? "grayscale-30 opacity-70" : ""
          }`}
        />
      </div>

      {/* Product Details */}
      <div className={list ? "flex-1 min-w-0 flex flex-wrap items-center gap-3" : "mt-3 flex-1 flex flex-col justify-between"}>
        <div className={list ? "min-w-0 flex-1 basis-32" : ""}>
          <h3 className={`font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight ${list ? "wrap-anywhere" : "line-clamp-1"}`}>
            {product.name}
          </h3>
          {list && (
            <div className="mt-1.5 flex items-center flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="wrap-anywhere">{product.category}</span>
              <span className="inline-flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${getBadgeStyle(product.status)}`} />
                {product.status}
              </span>
            </div>
          )}
        </div>

        {/* Price & Add to Cart button */}
        <div className={list ? "flex items-center justify-between gap-3 grow @lg:grow-0 @lg:gap-6" : "mt-3 flex items-end justify-between"}>
          <div>
            {!list && <span className="block text-[11px] text-gray-400 dark:text-gray-500 font-medium">Price</span>}
            <span className="text-base font-bold text-gray-900 dark:text-white">
              Rs. {product.price.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            disabled={isSoldOut}
            aria-label={`Add ${product.name} to cart`}
            onClick={() => onAddToCart(product)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isSoldOut
                ? "bg-gray-100 dark:bg-[#141b17] text-gray-400 dark:text-gray-600 border-gray-200 dark:border-[#202b25] cursor-not-allowed"
                : "bg-white dark:bg-[#202b25] text-gray-700 dark:text-gray-200 border-gray-300 dark:border-[#2f3f36] hover:border-gray-400 dark:hover:border-emerald-600 hover:bg-gray-50 dark:hover:bg-[#26342d] active:scale-95 shadow-2xs"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
            <span className={list ? "hidden @lg:inline" : ""}>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
}
