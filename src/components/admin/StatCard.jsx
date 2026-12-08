"use client";

import { ArrowUpRight } from "lucide-react";

const DEFAULT_SPARKLINE = [28, 42, 34, 58, 46, 72, 54, 82];

function buildSmoothSparklinePath(points, width = 88, height = 34) {
  if (!points || points.length < 2) return "";
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const padY = 4;
  const usableH = height - padY * 2;

  const coords = points.map((val, idx) => ({
    x: (idx / (points.length - 1)) * width,
    y: height - padY - ((val - min) / range) * usableH,
  }));

  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Reusable KPI StatCard with dynamic increase (green) / decrease (red) graph colors
 * and light/dark POS theme polish.
 */
export default function StatCard({
  title,
  value,
  trendText,
  trendPositive = true,
  icon: Icon,
  iconBadgeClass = "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/15 dark:border-emerald-700/30",
  isPrimary = false,
  sparklinePoints = DEFAULT_SPARKLINE,
}) {
  const safeSlug = String(title || "stat")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const gradientId = `stat-spark-${safeSlug}`;
  const pathData = buildSmoothSparklinePath(sparklinePoints);
  const areaData = pathData ? `${pathData} L 88 34 L 0 34 Z` : "";

  const sparklineColorClass = isPrimary
    ? trendPositive
      ? "text-[#6ee7b7]"
      : "text-[#fca5a5]"
    : trendPositive
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-red-600 dark:text-red-400";

  const trendTextColorClass = isPrimary
    ? trendPositive
      ? "text-emerald-200"
      : "text-red-200"
    : trendPositive
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-red-600 dark:text-red-400";

  return (
    <div
      className={`rounded-3xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 ${
        isPrimary
          ? "bg-linear-to-br from-[#254d38] via-[#214633] to-[#1a3828] dark:from-[#254d38] dark:via-[#1f4230] dark:to-[#163022] text-white border border-[#254d38]/80 dark:border-emerald-700/40 shadow-md"
          : "bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] shadow-xs hover:shadow-md"
      }`}
    >
      {/* Top Row: Icon Badge + Title + Decorative Arrow Indicator */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                isPrimary ? "bg-white text-[#254d38] shadow-xs" : iconBadgeClass
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
          )}
          <p
            className={`text-sm font-semibold truncate ${
              isPrimary ? "text-white/95" : "text-gray-800 dark:text-gray-200"
            }`}
          >
            {title}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            isPrimary
              ? "bg-white text-[#254d38] shadow-2xs"
              : "bg-[#f4f7f5] dark:bg-[#1e2722] text-[#254d38] dark:text-emerald-400 border border-gray-200/70 dark:border-[#27352d]"
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      {/* Bottom Row: Value + Trend on Left, Dynamic Green/Red Sparkline on Right */}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-2xl sm:text-[26px] font-extrabold tracking-tight leading-none ${
              isPrimary ? "text-white" : "text-gray-900 dark:text-white"
            }`}
          >
            {value}
          </p>
          {trendText && (
            <p className={`text-[11px] font-semibold mt-2 truncate ${trendTextColorClass}`}>
              {trendText}
            </p>
          )}
        </div>

        <svg
          viewBox="0 0 88 34"
          className={`w-22 h-9 shrink-0 overflow-visible ${sparklineColorClass}`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {areaData && <path d={areaData} fill={`url(#${gradientId})`} />}
          {pathData && (
            <path
              d={pathData}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
