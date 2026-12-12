"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  DollarSign,
  ShoppingBag,
  Package,
  Clock,
  Flame,
  CheckCircle2,
  XCircle,
  Users,
  Layers,
  ChevronDown,
} from "lucide-react";
import AdminLayout from "./AdminLayout";
import StatCard from "./StatCard";
import SalesAnalyticsCard from "./SalesAnalyticsCard";
import CategoryDonutCard from "./CategoryDonutCard";
import {
  INITIAL_AGENT_ORDERS as INITIAL_POS_ORDERS,
  INITIAL_AGENT_HISTORY,
  getStoredAgentOrders as getStoredPosOrders,
  getStoredAgentHistory,
} from "@/components/pos/ordersStore";
import {
  INITIAL_KITCHEN_ORDERS,
  getStoredKitchenOrders,
} from "@/components/kitchen/ordersStore";
import {
  INITIAL_TABLES,
  INITIAL_RESERVATIONS,
  getStoredTables,
  getStoredReservations,
  RESERVATIONS_UPDATED_EVENT,
} from "@/components/pos/reservationStore";
import { getStoredProducts } from "./menuStore";
const INITIAL_PRODUCTS = getStoredProducts();

const MAX_LIVE_ORDERS = 5;
const KITCHEN_ORDERS_STORAGE_KEY = "DameosPOS_kitchen_orders";
const ORDER_STATUS_FILTERS = [
  "All",
  "Pending",
  "Cooking",
  "Delivered",
  "Cancelled",
];
const FLOOR_STATUS_FILTERS = ["All", "Available", "Occupied", "Reserved"];

const FALLBACK_PRODUCT_IMAGE =
  INITIAL_PRODUCTS[0]?.image ||
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80";

const PRODUCT_BY_NAME = new Map(
  INITIAL_PRODUCTS.map((p) => [p.name.toLowerCase(), p]),
);

const PRODUCT_IMAGE_LOOKUP = new Map(
  INITIAL_PRODUCTS.map((p) => [p.name.toLowerCase(), p.image]),
);

function findProductForItemName(name = "") {
  const lower = name.toLowerCase();
  const exact = PRODUCT_BY_NAME.get(lower);
  if (exact) return exact;
  return (
    getStoredProducts().find(
      (p) =>
        lower.includes(p.name.toLowerCase()) ||
        p.name.toLowerCase().includes(lower),
    ) || null
  );
}

function getOrderProductImage(items = []) {
  for (const item of items) {
    const exact = PRODUCT_IMAGE_LOOKUP.get((item.name || "").toLowerCase());
    if (exact) return exact;
    const matched = findProductForItemName(item.name);
    if (matched) return matched.image;
  }
  return FALLBACK_PRODUCT_IMAGE;
}

function normalizeAdminOrderStatus(status) {
  const lower = (status || "").toLowerCase();
  if (
    lower === "completed" ||
    lower === "delivered" ||
    lower === "delivered/sent"
  ) {
    return "Delivered";
  }
  if (lower === "cooking") return "Cooking";
  if (lower === "cancelled") return "Cancelled";
  return "Pending";
}

function mergeAdminOrders(kitchenList = [], posList = []) {
  const mergedMap = new Map();
  let indexCounter = 0;

  const upsert = (rawOrder, source) => {
    if (!rawOrder?.orderId) return;
    const normalized = {
      ...rawOrder,
      status: normalizeAdminOrderStatus(rawOrder.status),
    };
    const existing = mergedMap.get(normalized.orderId);

    if (!existing) {
      mergedMap.set(normalized.orderId, {
        order: normalized,
        index: indexCounter++,
        source,
      });
      return;
    }

    const existingTs = Number(existing.order.updatedAtMs) || 0;
    const incomingTs = Number(normalized.updatedAtMs) || 0;

    if (incomingTs > existingTs) {
      mergedMap.set(normalized.orderId, {
        order: normalized,
        index: existing.index,
        source,
      });
    } else if (incomingTs === existingTs && normalized.status === "Cancelled") {
      mergedMap.set(normalized.orderId, {
        order: normalized,
        index: existing.index,
        source,
      });
    }
  };

  kitchenList.forEach((order) => upsert(order, "kitchen"));
  posList.forEach((order) => upsert(order, "pos"));

  return Array.from(mergedMap.values())
    .sort((a, b) => {
      const diff =
        (Number(b.order.updatedAtMs) || 0) - (Number(a.order.updatedAtMs) || 0);
      if (diff !== 0) return diff;
      return a.index - b.index;
    })
    .map((entry) => entry.order);
}

const INITIAL_ADMIN_ORDERS = mergeAdminOrders(
  INITIAL_KITCHEN_ORDERS,
  INITIAL_POS_ORDERS,
);

function getLiveAdminOrders() {
  return mergeAdminOrders(getStoredKitchenOrders(), getStoredPosOrders());
}

function getOrderStatusBadge(status) {
  switch (status) {
    case "Pending":
      return {
        label: "Pending",
        icon: Clock,
        className:
          "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/50",
      };
    case "Cooking":
      return {
        label: "Cooking",
        icon: Flame,
        className:
          "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/50",
      };
    case "Delivered":
      return {
        label: "Delivered",
        icon: CheckCircle2,
        className:
          "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border-[#254d38]/25 dark:border-emerald-700/40",
      };
    case "Cancelled":
      return {
        label: "Cancelled",
        icon: XCircle,
        className:
          "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200/80 dark:border-red-900/50",
      };
    default:
      return {
        label: status || "Unknown",
        icon: Clock,
        className:
          "bg-gray-100 dark:bg-[#1e2722] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-[#27352d]",
      };
  }
}

function getTableStatusBadge(status) {
  switch (status) {
    case "Available":
      return "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border-[#254d38]/25 dark:border-emerald-700/40";
    case "Occupied":
      return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/50";
    case "Reserved":
      return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/50";
    default:
      return "bg-gray-100 dark:bg-[#1e2722] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-[#27352d]";
  }
}

export default function DashboardView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [leftPanelTab, setLeftPanelTab] = useState("products");
  const [productCategoryFilter, setProductCategoryFilter] = useState("All");
  const [floorStatusFilter, setFloorStatusFilter] = useState("All");

  const [orders, setOrders] = useState(INITIAL_ADMIN_ORDERS);
  const [history, setHistory] = useState(INITIAL_AGENT_HISTORY);
  const [tables, setTables] = useState(INITIAL_TABLES);
  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS);

  // Sync live POS/Kitchen/Reservation store data safely on mount and updates
  useEffect(() => {
    let cancelled = false;

    const syncAllData = () => {
      if (cancelled) return;
      setOrders(getLiveAdminOrders());
      setHistory(getStoredAgentHistory());
      setTables(getStoredTables());
      setReservations(getStoredReservations());
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        syncAllData();
      }
    };

    Promise.resolve().then(syncAllData);

    window.addEventListener("DameosPOS_pos_data_updated", syncAllData);
    window.addEventListener(RESERVATIONS_UPDATED_EVENT, syncAllData);
    window.addEventListener("storage", syncAllData);
    window.addEventListener("focus", syncAllData);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      window.removeEventListener("DameosPOS_pos_data_updated", syncAllData);
      window.removeEventListener(RESERVATIONS_UPDATED_EVENT, syncAllData);
      window.removeEventListener("storage", syncAllData);
      window.removeEventListener("focus", syncAllData);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Compute KPI metrics & category summaries
  const metrics = useMemo(() => {
    const settledRevenue = history
      .filter((item) => !item.isCancelled)
      .reduce((sum, item) => sum + (Number(item.total) || 0), 0);

    const activeRevenue = orders
      .filter((item) => item.status !== "Cancelled")
      .reduce((sum, item) => sum + (Number(item.total) || 0), 0);

    const totalRevenue = activeRevenue;

    // Deduplicate cancelled orders across live orders and history
    const cancelledMap = new Map();
    orders.forEach((o) => {
      if (o.status === "Cancelled") {
        cancelledMap.set(o.orderId, Number(o.total) || 0);
      }
    });
    history.forEach((h) => {
      if (h.isCancelled) {
        cancelledMap.set(h.orderId, Number(h.total) || 0);
      }
    });
    const cancelledRevenue = Array.from(cancelledMap.values()).reduce(
      (sum, val) => sum + val,
      0,
    );
    const cancelledCount = cancelledMap.size;

    const nonCancelledOrders = orders.filter((o) => o.status !== "Cancelled");
    const totalOrdersCount = nonCancelledOrders.length;
    const today = new Date();
    const prior = new Date(today);
    prior.setDate(prior.getDate() - 1);
    function period(day) {
      return nonCancelledOrders.filter(
        (o) => new Date(o.updatedAtMs).toDateString() === day.toDateString(),
      );
    }
    const previous = period(prior),
      current = period(today);
    function growth(now, then) {
      return then ? Math.round((100 * (now - then)) / then) : 0;
    }
    const revenue = (rows) => rows.reduce((s, o) => s + Number(o.total), 0);
    const revenueDeltaPct = growth(revenue(current), revenue(previous)),
      revenuePositive = revenueDeltaPct >= 0;
    const ordersDeltaPct = growth(current.length, previous.length),
      ordersPositive = ordersDeltaPct >= 0;
    const netRevenue = activeRevenue;
    const pendingCount = orders.filter((o) => o.status === "Pending").length;
    const cookingCount = orders.filter((o) => o.status === "Cooking").length;
    const deliveredCount = orders.filter(
      (o) => o.status === "Delivered",
    ).length;

    const availableTablesCount = tables.filter(
      (t) => t.status === "Available",
    ).length;
    const occupiedTablesCount = tables.filter(
      (t) => t.status === "Occupied",
    ).length;
    const reservedTablesCount = tables.filter(
      (t) => t.status === "Reserved",
    ).length;
    const tablesPositive = availableTablesCount >= tables.length / 2;

    const units = (rows) =>
      rows.flatMap((o) => o.items).reduce((s, i) => s + i.qty, 0);
    const productDeltaPct = growth(units(current), units(previous));
    const productsPositive = productDeltaPct >= 0;

    const activeReservationCount = reservations.filter((r) =>
      ["Seated", "Confirmed", "Reserved"].includes(r.status),
    ).length;

    const categoryMap = new Map();
    getStoredProducts().forEach((product) => {
      const prev = categoryMap.get(product.category) || {
        name: product.category,
        count: 0,
        priceSum: 0,
        liveRevenue: 0,
        cancelledRevenue: 0,
      };
      prev.count += 1;
      prev.priceSum += Number(product.price) || 0;
      categoryMap.set(product.category, prev);
    });

    // Aggregate live and cancelled revenue by category (deduped by orderId)
    const processedOrderIds = new Set();
    orders.forEach((entry) => {
      if (entry.orderId && processedOrderIds.has(entry.orderId)) return;
      if (entry.orderId) processedOrderIds.add(entry.orderId);

      const isEntryCancelled =
        entry.status === "Cancelled" || Boolean(entry.isCancelled);
      (entry.items || []).forEach((item) => {
        const matched = findProductForItemName(item.name);
        if (!matched) return;
        const catEntry = categoryMap.get(matched.category);
        if (!catEntry) return;
        const amount =
          (Number(item.qty) || 1) * (Number(item.price) || matched.price || 0);
        if (isEntryCancelled) {
          catEntry.cancelledRevenue += amount;
        } else {
          catEntry.liveRevenue += amount;
        }
      });
    });

    const categories = Array.from(categoryMap.values())
      .map((cat) => {
        const categorySales = (rows) =>
          units(
            rows.map((o) => ({
              ...o,
              items: o.items.filter(
                (i) => findProductForItemName(i.name)?.category === cat.name,
              ),
            })),
          );
        const changePct = growth(
          categorySales(current),
          categorySales(previous),
        );
        return {
          name: cat.name,
          count: cat.count,
          avgPrice: Math.round(cat.priceSum / cat.count),
          liveRevenue: Math.round(cat.liveRevenue),
          isIncreasing: changePct >= 0,
          changePct,
        };
      })
      .sort((a, b) => b.count - a.count);

    // Count sold quantities per dish across history + live orders
    const soldCountMap = new Map();
    orders.forEach((entry) => {
      if (entry.status === "Cancelled" || entry.isCancelled) return;
      (entry.items || []).forEach((item) => {
        const key = (item.name || "").toLowerCase();
        soldCountMap.set(
          key,
          (soldCountMap.get(key) || 0) + (Number(item.qty) || 1),
        );
      });
    });

    const rankedProducts = getStoredProducts()
      .map((product, index) => {
        const liveQty = soldCountMap.get(product.name.toLowerCase()) || 0;

        return {
          ...product,
          soldCount: liveQty,
        };
      })
      .sort((a, b) => b.soldCount - a.soldCount);

    return {
      totalRevenue,
      cancelledRevenue,
      revenueDeltaPct,
      revenuePositive,
      totalOrdersCount,
      ordersDeltaPct,
      ordersPositive,
      productDeltaPct,
      productsPositive,
      tablesPositive,
      activeOrdersCount: nonCancelledOrders.length,
      pendingCount,
      cookingCount,
      deliveredCount,
      availableTablesCount,
      occupiedTablesCount,
      reservedTablesCount,
      totalTablesCount: tables.length,
      activeReservationCount,
      totalProductsCount: getStoredProducts().length,
      categories,
      rankedProducts,
    };
  }, [orders, history, tables, reservations]);

  // Filter live orders by header search & selected status filter
  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        orderStatusFilter === "All" || order.status === orderStatusFilter;

      if (!matchesStatus) return false;
      if (!q) return true;

      const matchesId = (order.orderId || "").toLowerCase().includes(q);
      const matchesCustomer = (order.customerName || "")
        .toLowerCase()
        .includes(q);
      const matchesTable = (order.tableNumber || "").toLowerCase().includes(q);
      const matchesItems = (order.items || []).some((item) =>
        (item.name || "").toLowerCase().includes(q),
      );

      return matchesId || matchesCustomer || matchesTable || matchesItems;
    });
  }, [orders, orderStatusFilter, searchQuery]);

  const displayedOrders = useMemo(
    () => filteredOrders.slice(0, MAX_LIVE_ORDERS),
    [filteredOrders],
  );

  // Filter top products
  const filteredTopProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return metrics.rankedProducts
      .filter((product) => {
        const matchesCat =
          productCategoryFilter === "All" ||
          product.category === productCategoryFilter;
        if (!matchesCat) return false;
        if (!q) return true;
        return (
          product.name.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 12);
  }, [metrics.rankedProducts, productCategoryFilter, searchQuery]);

  // Filter floor tables by floor filter and search query
  const filteredTables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return tables.filter((table) => {
      const matchesStatus =
        floorStatusFilter === "All" || table.status === floorStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;

      return (
        (table.name || "").toLowerCase().includes(q) ||
        (table.section || "").toLowerCase().includes(q) ||
        (table.currentGuest || "").toLowerCase().includes(q) ||
        (table.reservedFor || "").toLowerCase().includes(q)
      );
    });
  }, [tables, floorStatusFilter, searchQuery]);

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="Welcome back! Your restaurant's performance view"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search orders, guests, products... (Ctrl+/)"
    >
      <div className="space-y-6">
        {/* Row 1: 4 KPI StatCards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            isPrimary
            title="Total Revenue"
            value={`Rs. ${metrics.totalRevenue.toLocaleString()}`}
            trendText={`${metrics.revenuePositive ? "↑" : "↓"} ${Math.abs(
              metrics.revenueDeltaPct,
            )}% this week`}
            trendPositive={metrics.revenuePositive}
            icon={DollarSign}
            sparklinePoints={
              metrics.revenuePositive
                ? [32, 48, 38, 64, 52, 78, 60, 88]
                : [82, 74, 78, 60, 64, 46, 52, 34]
            }
          />

          <StatCard
            title="Total Orders"
            value={metrics.totalOrdersCount}
            trendText={`${metrics.ordersPositive ? "↑" : "↓"} ${Math.abs(
              metrics.ordersDeltaPct,
            )}% · ${metrics.pendingCount} Pending`}
            trendPositive={metrics.ordersPositive}
            icon={ShoppingBag}
            iconBadgeClass="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/40"
            sparklinePoints={
              metrics.ordersPositive
                ? [25, 36, 30, 52, 42, 60, 55, 76]
                : [74, 62, 68, 52, 56, 40, 44, 28]
            }
          />

          <StatCard
            title="Total Product"
            value={metrics.totalProductsCount}
            trendText={`${metrics.productsPositive ? "↑" : "↓"} ${Math.abs(
              metrics.productDeltaPct,
            )}% this week`}
            trendPositive={metrics.productsPositive}
            icon={Package}
            iconBadgeClass="bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 border border-violet-200/70 dark:border-violet-800/40"
            sparklinePoints={
              metrics.productsPositive
                ? [34, 46, 40, 58, 50, 68, 62, 80]
                : [72, 64, 70, 54, 58, 44, 48, 32]
            }
          />

          <StatCard
            title="Available Tables"
            value={`${metrics.availableTablesCount} / ${metrics.totalTablesCount}`}
            trendText={`${metrics.tablesPositive ? "↑" : "↓"} ${
              metrics.occupiedTablesCount
            } Occupied · ${metrics.reservedTablesCount} Reserved`}
            trendPositive={metrics.tablesPositive}
            icon={Users}
            iconBadgeClass={
              metrics.tablesPositive
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/40"
                : "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-800/40"
            }
            sparklinePoints={
              metrics.tablesPositive
                ? [30, 46, 40, 56, 48, 64, 58, 72]
                : [70, 62, 66, 52, 54, 42, 46, 30]
            }
          />
        </div>

        {/* Row 2: Sales Analytics + Sales By Category Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-6 items-stretch">
          <SalesAnalyticsCard
            totalRevenue={metrics.totalRevenue}
            cancelledRevenue={metrics.cancelledRevenue}
          />
          <CategoryDonutCard
            categories={metrics.categories}
            totalProductsCount={metrics.totalProductsCount}
            totalOrdersCount={metrics.totalOrdersCount}
          />
        </div>

        {/* Row 3: Top Products / Dining Floor & Live Orders & Transactions (Equal Height) */}
        <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6 items-stretch">
          {/* Left Card: Top Products & Dining Floor */}
          <section className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl shadow-xs overflow-hidden transition-colors flex flex-col h-full xl:h-[420px]">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-[#27352d] space-y-3 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#f0f5f2] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d]">
                  <button
                    type="button"
                    onClick={() => setLeftPanelTab("products")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      leftPanelTab === "products"
                        ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                        : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    Top Products
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeftPanelTab("floor")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      leftPanelTab === "floor"
                        ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                        : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    Dining Floor
                  </button>
                </div>

                {leftPanelTab === "products" ? (
                  <div className="relative">
                    <select
                      value={productCategoryFilter}
                      onChange={(e) => setProductCategoryFilter(e.target.value)}
                      aria-label="Filter top products by category"
                      className="appearance-none pl-3 pr-7 py-1 rounded-full bg-[#f0f7f3] dark:bg-[#1e2722] border border-[#254d38]/20 dark:border-[#27352d] text-[11px] font-semibold text-[#254d38] dark:text-gray-200 focus:outline-none focus:border-[#254d38] cursor-pointer max-w-[125px] truncate"
                    >
                      <option
                        value="All"
                        className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100"
                      >
                        All
                      </option>
                      {metrics.categories.map((cat) => (
                        <option
                          key={cat.name}
                          value={cat.name}
                          className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100"
                        >
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3 h-3 text-[#254d38] dark:text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                ) : (
                  <div className="relative">
                    <select
                      value={floorStatusFilter}
                      onChange={(e) => setFloorStatusFilter(e.target.value)}
                      aria-label="Filter dining floor by status"
                      className="appearance-none pl-3 pr-7 py-1 rounded-full bg-[#f0f7f3] dark:bg-[#1e2722] border border-[#254d38]/20 dark:border-[#27352d] text-[11px] font-semibold text-[#254d38] dark:text-gray-200 focus:outline-none focus:border-[#254d38] cursor-pointer"
                    >
                      {FLOOR_STATUS_FILTERS.map((status) => (
                        <option
                          key={status}
                          value={status}
                          className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100"
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3 h-3 text-[#254d38] dark:text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 space-y-2.5 flex-1 min-h-0 overflow-y-auto admin-slim-scrollbar">
              {leftPanelTab === "products" ? (
                filteredTopProducts.length === 0 ? (
                  <p className="text-xs text-center text-gray-500 dark:text-gray-400 py-8">
                    No products match your search.
                  </p>
                ) : (
                  filteredTopProducts.map((product) => (
                    <div
                      key={product.id}
                      className="p-3 rounded-2xl bg-[#f4f7f5] dark:bg-[#1b241f] border border-gray-200/90 dark:border-[#27352d] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={44}
                          height={44}
                          unoptimized
                          className="w-11 h-11 rounded-xl object-cover shrink-0 border border-gray-200/80 dark:border-[#27352d] bg-white"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-gray-600 dark:text-gray-400 truncate mt-0.5">
                            {product.soldCount} sold &bull; {product.category}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-extrabold text-[#254d38] dark:text-white shrink-0">
                        Rs. {Number(product.price || 0).toLocaleString()}
                      </span>
                    </div>
                  ))
                )
              ) : filteredTables.length === 0 ? (
                <p className="text-xs text-center text-gray-500 dark:text-gray-400 py-8">
                  No tables match the selected filter.
                </p>
              ) : (
                filteredTables.map((table) => (
                  <div
                    key={table.id}
                    className="p-3 rounded-2xl bg-[#f4f7f5] dark:bg-[#1b241f] border border-gray-200/90 dark:border-[#27352d] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900 dark:text-white">
                          {table.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-500 dark:text-gray-400">
                          <Users className="w-3 h-3" />
                          {table.capacity}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {table.section}
                        {table.currentGuest ? ` · ${table.currentGuest}` : ""}
                        {table.reservedFor ? ` · ${table.reservedFor}` : ""}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${getTableStatusBadge(
                        table.status,
                      )}`}
                    >
                      {table.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Right Card: Live Orders & Transactions (Max 5, Sticky Header, Status Only) */}
          <section className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl shadow-xs overflow-hidden transition-colors flex flex-col h-full xl:h-[420px]">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-[#27352d] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight">
                  Live Orders &amp; Transactions
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Showing {displayedOrders.length} of {filteredOrders.length}{" "}
                  orders (Max {MAX_LIVE_ORDERS})
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {ORDER_STATUS_FILTERS.map((status) => {
                  const active = orderStatusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                          : "bg-[#f4f7f5] dark:bg-[#1e2722] text-gray-700 dark:text-gray-300 hover:bg-[#e8efe9] dark:hover:bg-[#25322b]"
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-10 text-center space-y-3 flex-1 min-h-0 overflow-y-auto admin-slim-scrollbar flex flex-col items-center justify-center">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  No orders match your current filters.
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Try clearing the search bar or switching back to all order
                  statuses.
                </p>
                {(searchQuery || orderStatusFilter !== "All") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setOrderStatusFilter("All");
                    }}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#254d38] dark:bg-[#27533c] text-white text-xs font-semibold hover:bg-[#1c3c2b] transition cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto admin-slim-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-[#f0f5f2] dark:bg-[#1b241f] shadow-[0_1px_0_0_rgba(209,213,219,1)] dark:shadow-[0_1px_0_0_rgba(39,53,45,1)]">
                    <tr className="text-[11px] font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                      <th className="px-5 py-3">#</th>
                      <th className="px-5 py-3">Product</th>
                      <th className="px-5 py-3">Time</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Price</th>
                      <th className="px-5 py-3">Customer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#27352d] text-xs">
                    {displayedOrders.map((order) => {
                      const badge = getOrderStatusBadge(order.status);
                      const BadgeIcon = badge.icon;
                      const itemSummary = (order.items || [])
                        .map((i) => `${i.qty}× ${i.name}`)
                        .join(", ");
                      const primaryDishImage = getOrderProductImage(
                        order.items,
                      );

                      return (
                        <tr
                          key={order.orderId}
                          className="hover:bg-[#f4f7f5] dark:hover:bg-[#1b241f] transition-colors"
                        >
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span className="font-mono font-bold text-gray-900 dark:text-white">
                              #{order.orderId}
                            </span>
                            {order.receiptNumber && (
                              <span className="block text-[10px] font-mono text-gray-400 dark:text-gray-500 mt-0.5">
                                {order.receiptNumber}
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-3.5 max-w-[230px]">
                            <div className="flex items-center gap-2.5">
                              <Image
                                src={primaryDishImage}
                                alt={order.items?.[0]?.name || "Ordered item"}
                                width={34}
                                height={34}
                                unoptimized
                                className="w-8.5 h-8.5 rounded-lg object-cover shrink-0 border border-gray-200/70 dark:border-[#27352d]"
                              />
                              <p
                                className="text-gray-800 dark:text-gray-200 font-medium line-clamp-2"
                                title={itemSummary}
                              >
                                {itemSummary}
                              </p>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 whitespace-nowrap text-gray-500 dark:text-gray-400">
                            <span className="block font-medium text-gray-700 dark:text-gray-300">
                              {order.updatedAt || order.orderTime}
                            </span>
                            {order.updatedAt ? (
                              <span className="text-[10px] text-[#254d38] dark:text-emerald-400 font-medium">
                                Updated
                              </span>
                            ) : (
                              typeof order.elapsedMinutes === "number" && (
                                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                  {order.elapsedMinutes}m ago
                                </span>
                              )
                            )}
                          </td>

                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.className}`}
                            >
                              <BadgeIcon className="w-3 h-3" />
                              <span>{badge.label}</span>
                            </span>
                          </td>

                          <td className="px-5 py-3.5 whitespace-nowrap font-bold text-gray-900 dark:text-white">
                            Rs. {Number(order.total || 0).toLocaleString()}
                          </td>

                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span className="font-semibold text-gray-900 dark:text-gray-100 block">
                              {order.customerName}
                            </span>
                            <span className="text-[11px] text-[#254d38] dark:text-emerald-400 font-medium">
                              {order.tableNumber}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Row 4: Full-Width Top Menu Categories Card */}
        <section className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl shadow-xs overflow-hidden transition-colors">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
              <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight">
                Top Menu Categories
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
              {metrics.totalProductsCount} items
            </span>
          </div>

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {metrics.categories.map((category) => (
              <div
                key={category.name}
                className="px-3.5 py-3 rounded-2xl bg-[#f4f7f5] dark:bg-[#1b241f] border border-gray-200/90 dark:border-[#27352d] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                    {category.name}
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    Avg. Rs. {category.avgPrice.toLocaleString()}
                  </p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30 shrink-0">
                  {category.count} items
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
