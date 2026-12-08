"use client";

import { useState, useId } from "react";
import { ChevronDown, TrendingUp, TrendingDown } from "lucide-react";

const WEEKLY_DATA = [
  { day: "MON", factor: 0.11 },
  { day: "TUE", factor: 0.14 },
  { day: "WED", factor: 0.12 },
  { day: "THU", factor: 0.16 },
  { day: "FRI", factor: 0.19 },
  { day: "SAT", factor: 0.13 },
  { day: "SUN", factor: 0.15 },
];

const MONTHLY_DATA = [
  { day: "MON", factor: 0.12 },
  { day: "TUE", factor: 0.15 },
  { day: "WED", factor: 0.13 },
  { day: "THU", factor: 0.17 },
  { day: "FRI", factor: 0.18 },
  { day: "SAT", factor: 0.11 },
  { day: "SUN", factor: 0.14 },
];

/**
 * Reusable Sales Analytics spline area chart with dynamic green (payment increase)
 * and red (payment decrease) coloring per segment and selected day in light/dark mode.
 */
export default function SalesAnalyticsCard({
  totalRevenue = 12540,
  cancelledRevenue = 0,
}) {
  const [timeframe, setTimeframe] = useState("Weekly");
  const [selectedDay, setSelectedDay] = useState("FRI");

  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const upAreaId = `sales-up-area-${rawUid}`;
  const downAreaId = `sales-down-area-${rawUid}`;
  const upColId = `sales-up-col-${rawUid}`;
  const downColId = `sales-down-col-${rawUid}`;

  const baseRevenue = Math.max(Number(totalRevenue) || 0, 12540);
  const displayTotal = timeframe === "Weekly" ? baseRevenue : Math.round(baseRevenue * 4.2);
  const template = timeframe === "Weekly" ? WEEKLY_DATA : MONTHLY_DATA;

  // Apply live cancellation pressure to the latest business peak (FRI) so cancellations reduce the curve
  const cancellationImpact = Math.min(0.45, (Number(cancelledRevenue) || 0) / Math.max(baseRevenue, 1));

  const pointsData = template.map((entry, idx) => {
    const adjustedFactor =
      entry.day === "FRI"
        ? Math.max(0.08, entry.factor * (1 - cancellationImpact))
        : entry.factor;
    const prevFactor = idx === 0 ? 0.1 : template[idx - 1].factor;
    const value = Math.round(displayTotal * adjustedFactor);
    const prevValue = Math.round(displayTotal * prevFactor);
    return {
      day: entry.day,
      value,
      prevValue,
    };
  });

  const maxVal = Math.max(...pointsData.map((p) => p.value), 100);
  const chartCeiling = Math.ceil((maxVal * 1.2) / 500) * 500;

  const svgWidth = 620;
  const svgHeight = 205;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 26;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const baselineY = padTop + plotH;

  const coords = pointsData.map((item, index) => {
    const x = padLeft + (index / (pointsData.length - 1)) * plotW;
    const y = padTop + plotH - (item.value / chartCeiling) * plotH;
    return { ...item, x, y };
  });

  // Build individual smooth cubic Bezier segments colored green on increase and red on decrease
  const segments = coords.slice(0, -1).map((p0, idx) => {
    const p1 = coords[idx + 1];
    const cpx = ((p0.x + p1.x) / 2).toFixed(1);
    const lineD = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${cpx} ${p0.y.toFixed(1)}, ${cpx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    const areaD = `${lineD} L ${p1.x.toFixed(1)} ${baselineY.toFixed(1)} L ${p0.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
    const isIncrease = p1.value >= p0.value;

    return {
      key: `${p0.day}-${p1.day}`,
      lineD,
      areaD,
      isIncrease,
    };
  });

  const selectedIndex = Math.max(
    0,
    coords.findIndex((p) => p.day === selectedDay)
  );
  const selectedPoint = coords[selectedIndex] || coords[4];
  const prevValueForSelected =
    selectedIndex > 0 ? coords[selectedIndex - 1].value : selectedPoint.prevValue;
  const dayDeltaPct =
    prevValueForSelected > 0
      ? Number(
          (((selectedPoint.value - prevValueForSelected) / prevValueForSelected) * 100).toFixed(1)
        )
      : 0;
  const isSelectedUp = dayDeltaPct >= 0;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    y: padTop + plotH - ratio * plotH,
    label:
      ratio === 0
        ? "Rs. 0"
        : `Rs. ${((chartCeiling * ratio) / 1000).toFixed(1)}k`,
  }));

  return (
    <section className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl p-5 shadow-xs flex flex-col justify-between h-full xl:h-[380px] transition-colors">
      {/* Top Header & Subheader */}
      <div className="flex items-start justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight">
            Sales Analytics
          </h2>
          <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
            <span className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Rs. {displayTotal.toLocaleString()}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isSelectedUp
                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50"
                  : "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50"
              }`}
            >
              {isSelectedUp ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span>
                {isSelectedUp ? "+" : ""}
                {dayDeltaPct}% ({selectedPoint.day})
              </span>
            </span>
          </div>
        </div>

        <div className="relative">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            aria-label="Sales analytics timeframe"
            className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full bg-[#f0f7f3] dark:bg-[#1e2722] border border-[#254d38]/20 dark:border-[#27352d] text-xs font-semibold text-[#254d38] dark:text-gray-200 focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 cursor-pointer"
          >
            <option value="Weekly" className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100">
              Weekly
            </option>
            <option value="Monthly" className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100">
              Monthly
            </option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#254d38] dark:text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Interactive SVG Spline Area Chart */}
      <div className="flex-1 min-h-0 flex items-center pt-2">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-full max-h-[250px] overflow-visible select-none"
          role="img"
          aria-label="Sales analytics chart across days of the week"
        >
          <defs>
            <linearGradient id={upAreaId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id={downAreaId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dc2626" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id={upColId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#254d38" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id={downColId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.92" />
            </linearGradient>
          </defs>

          {/* Horizontal Dashed Grid Lines & Y-Axis Labels */}
          {yTicks.map((tick) => (
            <g key={tick.label}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={svgWidth - padRight}
                y2={tick.y}
                stroke="currentColor"
                className="text-gray-200 dark:text-[#27352d]"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={tick.y + 3.5}
                textAnchor="end"
                className="fill-gray-600 dark:fill-gray-400 text-[10px] font-medium"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Selected Day Vertical Highlight Band */}
          <rect
            x={selectedPoint.x - 24}
            y={Math.max(padTop, selectedPoint.y - 18)}
            width="48"
            height={baselineY - Math.max(padTop, selectedPoint.y - 18) + 22}
            rx="10"
            fill={`url(#${isSelectedUp ? upColId : downColId})`}
          />

          {/* Per-Segment Area Fill & Spline Stroke (Green for increases, Red for decreases) */}
          {segments.map((seg) => (
            <g key={seg.key}>
              <path
                d={seg.areaD}
                fill={`url(#${seg.isIncrease ? upAreaId : downAreaId})`}
              />
              <path
                d={seg.lineD}
                fill="none"
                className={
                  seg.isIncrease
                    ? "stroke-emerald-600 dark:stroke-emerald-400"
                    : "stroke-red-600 dark:stroke-red-400"
                }
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Selected Point Marker + Floating Value Pill */}
          <g>
            <circle
              cx={selectedPoint.x}
              cy={selectedPoint.y}
              r="5.5"
              className={`fill-white dark:fill-[#161d19] ${
                isSelectedUp
                  ? "stroke-emerald-600 dark:stroke-emerald-400"
                  : "stroke-red-600 dark:stroke-red-400"
              }`}
              strokeWidth="3"
            />
            <g
              transform={`translate(${Math.min(
                Math.max(selectedPoint.x + 12, padLeft + 10),
                svgWidth - 115
              )}, ${Math.max(selectedPoint.y - 24, 6)})`}
            >
              <rect
                width="98"
                height="22"
                rx="11"
                className={
                  isSelectedUp
                    ? "fill-[#254d38] dark:fill-emerald-600"
                    : "fill-red-600 dark:fill-red-500"
                }
              />
              <text
                x="49"
                y="14.5"
                textAnchor="middle"
                className="fill-white text-[10px] font-bold"
              >
                Rs. {selectedPoint.value.toLocaleString()}
              </text>
            </g>
          </g>

          {/* Clickable X-Axis Day Labels */}
          {coords.map((pt) => {
            const isSelected = pt.day === selectedPoint.day;
            return (
              <g
                key={pt.day}
                onClick={() => setSelectedDay(pt.day)}
                className="cursor-pointer"
              >
                <rect
                  x={pt.x - 24}
                  y={padTop}
                  width="48"
                  height={plotH + 26}
                  fill="transparent"
                />
                <text
                  x={pt.x}
                  y={baselineY + 17}
                  textAnchor="middle"
                  className={`text-[10px] font-bold transition-colors ${
                    isSelected
                      ? "fill-white"
                      : "fill-gray-600 dark:fill-gray-400 hover:fill-gray-900 dark:hover:fill-gray-200"
                  }`}
                >
                  {pt.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
