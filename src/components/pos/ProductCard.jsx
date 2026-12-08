"use client";

import Image from "next/image";
import { ShoppingCart } from "lucide-react";

export default function ProductCard({ product, onAddToCart }) {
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
    <div className="bg-[#fbfbfa] dark:bg-[#18201c] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-3 flex flex-col justify-between hover:shadow-md dark:hover:border-emerald-700/50 transition-all duration-200 group">
      {/* Top Image area with status badge */}
      <div className="relative w-full aspect-square rounded-xl bg-gray-100/70 dark:bg-[#111714] overflow-hidden flex items-center justify-center p-3">
        {/* Status Badge */}
        <span
          className={`absolute top-2.5 left-2.5 z-10 text-[11px] font-medium px-2.5 py-0.5 rounded-full shadow-xs ${getBadgeStyle(
            product.status
          )}`}
        >
          {product.status}
        </span>

        {/* Dish image */}
        <Image
          src={product.image}
          alt={product.name}
          width={240}
          height={240}
          unoptimized
          className={`w-full h-full object-cover rounded-full shadow-sm group-hover:scale-105 transition-transform duration-300 ${
            isSoldOut ? "grayscale-30 opacity-70" : ""
          }`}
        />
      </div>

      {/* Product Details */}
      <div className="mt-3 flex-1 flex flex-col justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight line-clamp-1">
          {product.name}
        </h3>

        {/* Price & Add to Cart button */}
        <div className="mt-3 flex items-end justify-between">
          <div>
            <span className="block text-[11px] text-gray-400 dark:text-gray-500 font-medium">Price</span>
            <span className="text-base font-bold text-gray-900 dark:text-white">
              Rs. {product.price.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => onAddToCart(product)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isSoldOut
                ? "bg-gray-100 dark:bg-[#141b17] text-gray-400 dark:text-gray-600 border-gray-200 dark:border-[#202b25] cursor-not-allowed"
                : "bg-white dark:bg-[#202b25] text-gray-700 dark:text-gray-200 border-gray-300 dark:border-[#2f3f36] hover:border-gray-400 dark:hover:border-emerald-600 hover:bg-gray-50 dark:hover:bg-[#26342d] active:scale-95 shadow-2xs"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
}
