"use client";

export const CATEGORIES = [
  "Show all",
  "Special Deals",
  "Burgers",
  "Pizza",
  "Wraps",
  "Sandwiches",
  "Paratha Rolls",
  "Pasta",
  "Chicken Bites",
  "Fries",
  "Shakes & Tea",
  "Fresh Juices",
  "Add-On",
];

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  categories = CATEGORIES,
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      {categories.map((category) => {
        const isSelected = selectedCategory === category;
        return (
          <button
            key={category}
            onClick={() => onSelectCategory(category)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              isSelected
                ? "border border-[#254d38] dark:border-emerald-500 text-[#254d38] dark:text-emerald-400 bg-[#f0f7f3] dark:bg-[#1a2b21] shadow-xs font-semibold"
                : "border border-transparent dark:border-[#27352d]/60 bg-gray-100/80 dark:bg-[#1e2722] text-gray-600 dark:text-gray-300 hover:bg-gray-200/70 dark:hover:bg-[#25322b] hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
