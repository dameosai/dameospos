"use client";

import { useState } from "react";
import { ChevronDown, TrendingUp, TrendingDown } from "lucide-react";

const GREEN_SHADES = ["#254d38", "#16a34a", "#10b981"];
const RED_SHADE = "#ef4444";

/**
 * Reusable Sales By Category donut chart card with dynamic green (increase)
 * and red (decrease) colors for category segments and trend badges.
 */
export default function CategoryDonutCard({
  categories = [],
  totalProductsCount = 0,
  totalOrdersCount = 0,
}) {
  const [timeframe, setTimeframe] = useState("Monthly");

  const multiplier = timeframe === "Monthly" ? 120 : 28;
  let greenIdx = 0;

  const topFour = categories.slice(0, 4).map((cat) => {
    const isIncreasing = cat.isIncreasing !== false;
    const changePct =
      typeof cat.changePct === "number" ? cat.changePct : isIncreasing ? 18 : -6;
    const color = isIncreasing
      ? GREEN_SHADES[greenIdx++ % GREEN_SHADES.length]
      : RED_SHADE;

    return {
      name: cat.name,
      value: cat.count * multiplier + (Number(cat.liveRevenue) || 0),
      count: cat.count,
      isIncreasing,
      changePct,
      color,
    };
  });

  const fallbackCategories =
    topFour.length > 0
      ? topFour
      : [
          {
            name: "Shakes & Tea",
            value: 2520,
            count: 21,
            isIncreasing: true,
            changePct: 19,
            color: GREEN_SHADES[0],
          },
          {
            name: "Pizza",
            value: 2400,
            count: 20,
            isIncreasing: true,
            changePct: 35,
            color: GREEN_SHADES[1],
          },
          {
            name: "Fresh Juices",
            value: 1680,
            count: 14,
            isIncreasing: false,
            changePct: -4,
            color: RED_SHADE,
          },
          {
            name: "Burgers",
            value: 1320,
            count: 11,
            isIncreasing: true,
            changePct: 40,
            color: GREEN_SHADES[2],
          },
        ];

  const totalSliceValue =
    fallbackCategories.reduce((sum, item) => sum + item.value, 0) || 1;
  const totalSalesCount =
    totalSliceValue +
    (Number(totalProductsCount) || 0) * (timeframe === "Monthly" ? 45 : 10) +
    (Number(totalOrdersCount) || 0);

  const avgNetPct = Math.round(
    fallbackCategories.reduce((sum, item) => sum + item.changePct, 0) /
      fallbackCategories.length
  );
  const netIncrease = avgNetPct >= 0;

  // SVG Donut ring geometry: strokeWidth=18 + 4px visual gap => gap=22 prevents round-cap overlap
  const size = 156;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = 22;

  const segments = fallbackCategories.reduce((acc, item) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
    const rawLen = (item.value / totalSliceValue) * circumference;
    const dashLen = Math.max(rawLen - gap, 6);
    acc.push({
      ...item,
      dashLen,
      offset: prevOffset + gap / 2,
      nextOffset: prevOffset + rawLen,
    });
    return acc;
  }, []);

  const renderCallout = (item, positionClass, alignRight = false) => {
    if (!item) return null;
    return (
      <div className={`hidden sm:block absolute ${positionClass} max-w-[125px]`}>
        <div
          className={`flex items-center gap-1.5 ${
            alignRight ? "justify-end" : "justify-start"
          }`}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 truncate">
            {item.name}
          </span>
        </div>
        <div
          className={`flex items-center gap-1.5 mt-0.5 ${
            alignRight ? "justify-end" : "pl-3.5"
          }`}
        >
          <span className="text-xs font-bold text-gray-900 dark:text-white">
            {item.value.toLocaleString()}
          </span>
          <span
            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              item.isIncreasing
                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400"
                : "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400"
            }`}
          >
            {item.isIncreasing ? "↑" : "↓"} {item.isIncreasing ? "+" : ""}
            {item.changePct}%
          </span>
        </div>
      </div>
    );
  };

  return (
    <section className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl p-5 shadow-xs flex flex-col justify-between h-full xl:h-[380px] transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight">
          Sales By Category
        </h2>

        <div className="relative">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            aria-label="Category sales timeframe"
            className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full bg-[#f0f7f3] dark:bg-[#1e2722] border border-[#254d38]/20 dark:border-[#27352d] text-xs font-semibold text-[#254d38] dark:text-gray-200 focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 cursor-pointer"
          >
            <option value="Monthly" className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100">
              Monthly
            </option>
            <option value="Weekly" className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100">
              Weekly
            </option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#254d38] dark:text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Donut Chart + 4 Corner Callouts */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center my-2">
        {renderCallout(fallbackCategories[0], "top-1 left-0 text-left", false)}
        {renderCallout(fallbackCategories[1], "top-1 right-0 text-right", true)}
        {renderCallout(fallbackCategories[2], "bottom-1 left-0 text-left", false)}
        {renderCallout(fallbackCategories[3], "bottom-1 right-0 text-right", true)}

        {/* Center Donut Ring */}
        <div className="relative w-[156px] h-[156px] flex items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            role="img"
            aria-label="Category sales distribution donut chart"
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              className="stroke-[#eaf0ec] dark:stroke-[#1e2722]"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => (
              <circle
                key={seg.name}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${seg.dashLen} ${circumference - seg.dashLen}`}
                strokeDashoffset={-seg.offset}
                strokeLinecap="round"
              />
            ))}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight">
              {totalSliceValue.toLocaleString()}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 mt-1 px-2 py-0.5 rounded-full text-white text-[10px] font-bold ${
                netIncrease
                  ? "bg-emerald-600 dark:bg-emerald-500"
                  : "bg-red-600 dark:bg-red-500"
              }`}
            >
              <span>
                {netIncrease ? "+" : ""}
                {avgNetPct}%
              </span>
              {netIncrease ? (
                <TrendingUp className="w-2.5 h-2.5" />
              ) : (
                <TrendingDown className="w-2.5 h-2.5" />
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Total Counter */}
      <div className="text-center pt-1 shrink-0">
        <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
          Total Number of Sales
        </p>
        <p className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-0.5">
          {totalSalesCount.toLocaleString()}
        </p>
      </div>
    </section>
  );
}
