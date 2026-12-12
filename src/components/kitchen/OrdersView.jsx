"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Utensils,
  Clock,
  Flame,
  CheckCircle2,
  Search,
  FileCheck,
  ArrowRight,
  CalendarDays,
  Printer,
  ChefHat,
  Receipt,
  X,
  ListOrdered,
  Users,
} from "lucide-react";
import KitchenReceipt from "@/components/pos/KitchenReceipt";
import PosReceipt from "@/components/pos/PosReceipt";
import {
  LOGGED_IN_AGENT,
  getStoredAgentOrders,
  updateKitchenOrderStatus,
} from "./ordersStore";
import {
  getStoredReservations,
  RESERVATIONS_UPDATED_EVENT,
} from "@/components/pos/reservationStore";

export default function OrdersView() {
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [agentFilter, setAgentFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [statusNotice, setStatusNotice] = useState(null);
  const [reprintOrder, setReprintOrder] = useState(null);
  const [reprintTab, setReprintTab] = useState("kitchen");
  const [reprintNotice, setReprintNotice] = useState("");

  const openReprintModal = (order, tab) => {
    setReprintOrder(order);
    setReprintTab(tab);
    setReprintNotice("");
  };

  const handleReprintKot = () => {
    if (!reprintOrder) return;
    if (reprintTab === "kitchen") {
      setReprintNotice(
        `Order #${reprintOrder.orderId}: Kitchen Receipt reprinted on Kitchen KOT Printer.`,
      );
    } else {
      setReprintNotice(
        `Order #${reprintOrder.orderId}: Customer Receipt reprinted on POS Terminal KOT Printer.`,
      );
    }
  };

  // Load orders & reservations on mount & subscribe to store updates
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setOrders(getStoredAgentOrders());
      setReservations(getStoredReservations());
    });

    const handleUpdate = () => {
      setOrders(getStoredAgentOrders());
    };
    const handleReservationUpdate = () => {
      setReservations(getStoredReservations());
    };

    window.addEventListener("DameosPOS_pos_data_updated", handleUpdate);
    window.addEventListener(
      RESERVATIONS_UPDATED_EVENT,
      handleReservationUpdate,
    );
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("storage", handleReservationUpdate);

    return () => {
      cancelled = true;
      window.removeEventListener("DameosPOS_pos_data_updated", handleUpdate);
      window.removeEventListener(
        RESERVATIONS_UPDATED_EVENT,
        handleReservationUpdate,
      );
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("storage", handleReservationUpdate);
    };
  }, []);

  const handleStatusUpdate = async (orderId, newStatus) => {
    const log = await updateKitchenOrderStatus(orderId, newStatus).catch((e) =>
      alert(e.message),
    );
    setOrders(getStoredAgentOrders());
    if (log) {
      setStatusNotice({
        orderId: log.orderId,
        previousStatus: log.previousStatus,
        newStatus: log.newStatus,
        posAgentName: log.posAgentName,
      });
      setTimeout(() => {
        setStatusNotice(null);
      }, 6000);
    }
  };

  const findReservationForOrder = (order) => {
    return reservations.find(
      (r) =>
        (order.reservationId && r.id === order.reservationId) ||
        (r.table === order.tableNumber &&
          ["Seated", "Confirmed", "Reserved"].includes(r.status)),
    );
  };

  // Distinct POS agents present across all orders
  const posAgentOptions = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      if (o.agentId && !map.has(o.agentId)) {
        map.set(o.agentId, {
          id: o.agentId,
          name: o.agentName || o.agentId,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  // Queue counts
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const cookingCount = orders.filter((o) => o.status === "Cooking").length;
  const completedCount = orders.filter((o) => o.status === "Completed").length;
  const activeQueueCount = pendingCount + cookingCount;

  // Sort active queue items (Pending & Cooking) before Completed, and assign Queue numbers (#01, #02, ...)
  const queuedOrders = useMemo(() => {
    const active = orders.filter(
      (o) => o.status === "Pending" || o.status === "Cooking",
    );
    const completed = orders.filter((o) => o.status === "Completed");

    const numberedActive = active.map((o, idx) => ({
      ...o,
      queuePosition: idx + 1,
    }));
    const numberedCompleted = completed.map((o) => ({
      ...o,
      queuePosition: null,
    }));

    return [...numberedActive, ...numberedCompleted];
  }, [orders]);

  const filteredOrders = queuedOrders.filter((o) => {
    const linkedRes = findReservationForOrder(o);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.orderId.toLowerCase().includes(q) ||
      (o.receiptNumber && o.receiptNumber.toLowerCase().includes(q)) ||
      o.tableNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      (o.agentName && o.agentName.toLowerCase().includes(q)) ||
      (o.agentId && o.agentId.toLowerCase().includes(q)) ||
      (linkedRes && linkedRes.id.toLowerCase().includes(q));

    const matchStatus =
      statusFilter === "All" ||
      o.status.toLowerCase() === statusFilter.toLowerCase();

    const matchAgent = agentFilter === "All" || o.agentId === agentFilter;

    return matchSearch && matchStatus && matchAgent;
  });

  const getStatusBadge = (status) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-900";
      case "cooking":
        return "bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-900";
      case "completed":
        return "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-900";
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border-gray-300 dark:border-gray-700";
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case "pending":
        return (
          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
        );
      case "cooking":
        return (
          <Flame className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
        );
      case "completed":
        return (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Update Toast Alert */}
      {statusNotice && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-900/60 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <FileCheck className="w-4 h-4" />
            </div>
            <div className="text-xs text-emerald-950 dark:text-emerald-200">
              <span className="font-bold">Kitchen Status Updated: </span>
              Order <strong>#{statusNotice.orderId}</strong> (from{" "}
              {statusNotice.posAgentName}) changed from{" "}
              <strong>{statusNotice.previousStatus}</strong> to{" "}
              <strong>{statusNotice.newStatus}</strong> and logged in your
              History.
            </div>
          </div>
          <Link
            href="/cafe-demo/kitchen/history"
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 dark:text-emerald-400 hover:underline shrink-0"
          >
            <span>View Status Log in History</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Kitchen Agent Credentials Header */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-[#254d38] dark:border-emerald-500 p-0.5 shrink-0 bg-gray-100 dark:bg-gray-800">
            <Image
              src={LOGGED_IN_AGENT.avatar}
              alt={LOGGED_IN_AGENT.name}
              width={48}
              height={48}
              unoptimized
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-base text-gray-900 dark:text-white">
                {LOGGED_IN_AGENT.name}
              </h2>
              <span className="bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/30 dark:border-emerald-600/30 font-mono text-xs font-bold px-2.5 py-0.5 rounded-md">
                ID: {LOGGED_IN_AGENT.id}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Assigned:{" "}
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                {LOGGED_IN_AGENT.role}
              </span>{" "}
              &bull; Live Multi-Terminal Kitchen Queue
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] px-3.5 py-2 rounded-2xl text-xs">
          <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="text-left leading-tight">
            <span className="block font-bold text-gray-800 dark:text-gray-200">
              All POS Agents ({posAgentOptions.length})
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400">
              Receiving orders across all terminals
            </span>
          </div>
        </div>
      </div>

      {/* Queue KPI Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#254d38] text-white flex items-center justify-center shrink-0">
            <ListOrdered className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
              Active in Queue
            </span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {activeQueueCount}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
              Waiting / Pending
            </span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {pendingCount}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
              Cooking Now
            </span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {cookingCount}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
              Completed
            </span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {completedCount}
            </span>
          </div>
        </div>
      </div>

      {/* Header Bar & Search/Filter Controls */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#254d38] dark:text-emerald-400" />
            <span>Kitchen Orders Queue</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Orders from all POS agents in queue order.
          </p>
        </div>

        {/* Filter Pills, POS Agent Filter, and Search */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search bar */}
          <div className="relative w-56 max-w-full">
            <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search ID, table, agent..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-xl pl-9 pr-3 py-1.5 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 transition"
            />
          </div>

          {/* POS Agent Filter */}
          <select
            aria-label="Filter by POS Agent"
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value)}
            className="bg-[#f4f5f7] dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-600 cursor-pointer"
          >
            <option value="All" className="dark:bg-[#161d19]">
              All POS Agents
            </option>
            {posAgentOptions.map((ag) => (
              <option key={ag.id} value={ag.id} className="dark:bg-[#161d19]">
                {ag.name} ({ag.id})
              </option>
            ))}
          </select>

          {/* Status Tab buttons */}
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-[#1e2722] p-1 rounded-xl border border-gray-200 dark:border-[#27352d]">
            {["All", "Pending", "Cooking", "Completed"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  statusFilter === tab
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Queue List Container */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-5 shadow-xs space-y-3 transition-colors">
        {/* Desktop List Header */}
        <div className="hidden lg:grid lg:grid-cols-[120px_185px_190px_1fr_250px] gap-4 px-4 py-2.5 rounded-2xl bg-gray-50/90 dark:bg-[#121915] border border-gray-200/80 dark:border-[#27352d] text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          <span>Queue #</span>
          <span>Order &amp; Table</span>
          <span>Generated By (POS)</span>
          <span>Ordered Items</span>
          <span className="text-right">Status &amp; Kitchen Actions</span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center text-gray-400 dark:text-gray-500 text-xs">
            No orders found in the kitchen queue matching your current filters.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const isPending = order.status === "Pending";
              const isCooking = order.status === "Cooking";
              const isCompleted = order.status === "Completed";
              const linkedReservation = findReservationForOrder(order);

              return (
                <div
                  key={order.orderId}
                  className={`grid grid-cols-1 lg:grid-cols-[120px_185px_190px_1fr_250px] gap-4 items-start lg:items-center p-4 rounded-2xl border transition-all ${
                    isCompleted
                      ? "bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-200/70 dark:border-emerald-900/40"
                      : isCooking
                        ? "bg-blue-50/20 dark:bg-blue-950/10 border-blue-200 dark:border-blue-900/60"
                        : "bg-amber-50/25 dark:bg-amber-950/10 border-amber-200 dark:border-amber-900/60"
                  }`}
                >
                  {/* Column 1: Queue Position & Timing */}
                  <div className="flex lg:flex-col items-center lg:items-start justify-between gap-1.5">
                    {order.queuePosition !== null ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold border ${
                          isCooking
                            ? "bg-blue-600 text-white border-blue-700"
                            : "bg-[#254d38] dark:bg-[#27533c] text-white border-[#1e3d2d]"
                        }`}
                      >
                        QUEUE #{String(order.queuePosition).padStart(2, "0")}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                        DONE
                      </span>
                    )}
                    <div className="text-[11px] text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1 font-semibold text-gray-700 dark:text-gray-300">
                        <Clock className="w-3 h-3" />
                        {order.orderTime}
                      </span>
                      <span className="block text-[10px] text-gray-400 dark:text-gray-500">
                        {order.elapsedMinutes} mins ago
                      </span>
                    </div>
                  </div>

                  {/* Column 2: Order & Table Details */}
                  <div className="space-y-1">
                    <div className="font-mono text-[11px]">
                      <span className="font-extrabold text-[#254d38] dark:text-emerald-400">
                        #{order.orderId}
                      </span>
                      <span className="text-gray-400 dark:text-gray-500 mx-1.5">
                        &bull;
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {order.receiptNumber || "N/A"}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-gray-900 dark:text-white leading-tight">
                      {order.tableNumber}
                    </h3>
                    <span className="text-xs text-gray-500 dark:text-gray-400 block">
                      Guest: {order.customerName}
                    </span>
                    {linkedReservation && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30 text-[10px] font-semibold">
                        <CalendarDays className="w-3 h-3" />
                        <span>{linkedReservation.id}</span>
                      </span>
                    )}
                  </div>

                  {/* Column 3: Generated By (POS Agent) */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30 font-bold flex items-center justify-center text-xs shrink-0">
                      {(order.agentName || "A").charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                        {order.agentName}
                      </p>
                      <div className="flex flex-wrap items-center gap-1 mt-0.5">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          ID: {order.agentId}
                        </span>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400">
                          {order.terminal || "Terminal 01"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Column 4: Ordered Items List */}
                  <div className="space-y-1.5">
                    {(order.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-white/90 dark:bg-[#1e2722] border border-gray-200/70 dark:border-[#27352d] rounded-xl px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-gray-900 dark:text-gray-100">
                          <span>{item.name}</span>
                          <span className="text-[#254d38] dark:text-emerald-400 font-extrabold shrink-0">
                            &times;{item.qty}
                          </span>
                        </div>
                        {item.notes && (
                          <span className="text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200/50 dark:border-amber-900/50 inline-block mt-1">
                            ⚠️ {item.notes}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Column 5: Status & Kitchen Update Actions */}
                  <div className="flex flex-col items-stretch lg:items-end gap-2">
                    <div className="flex items-center justify-between lg:justify-end gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-2xs ${getStatusBadge(
                          order.status,
                        )}`}
                      >
                        {getStatusIcon(order.status)}
                        <span>{order.status}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => openReprintModal(order, "kitchen")}
                        title="Print / View KOT"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 dark:border-[#2c3b32] bg-white dark:bg-[#1e2722] hover:bg-gray-100 dark:hover:bg-[#25322b] text-gray-700 dark:text-gray-200 text-[11px] font-bold transition cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                        <span>KOT</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 w-full">
                      {/* Update to Cooking */}
                      <button
                        type="button"
                        disabled={!isPending}
                        onClick={() =>
                          handleStatusUpdate(order.orderId, "Cooking")
                        }
                        className={`flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl border text-[11px] font-bold transition ${
                          isCooking
                            ? "border-blue-300 dark:border-blue-800 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 cursor-default"
                            : isCompleted
                              ? "border-gray-200 dark:border-[#27352d] bg-gray-100 dark:bg-[#1e2722] text-gray-400 dark:text-gray-500 opacity-60 cursor-not-allowed"
                              : "border-blue-600 bg-blue-600 hover:bg-blue-700 text-white shadow-2xs active:scale-98 cursor-pointer"
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                        <span>{isCooking ? "Cooking" : "Start Cooking"}</span>
                      </button>

                      {/* Update to Completed */}
                      <button
                        type="button"
                        disabled={!isCooking}
                        title={
                          isPending
                            ? "Start cooking before marking completed"
                            : undefined
                        }
                        onClick={() =>
                          handleStatusUpdate(order.orderId, "Completed")
                        }
                        className={`flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl border text-[11px] font-bold transition ${
                          isCompleted
                            ? "border-emerald-300 dark:border-emerald-800 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 cursor-default"
                            : isPending
                              ? "border-gray-200 dark:border-[#27352d] bg-gray-100 dark:bg-[#1e2722] text-gray-400 dark:text-gray-500 opacity-60 cursor-not-allowed"
                              : "border-[#254d38] bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white shadow-2xs active:scale-98 cursor-pointer"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isCompleted ? "Completed" : "Mark Completed"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reprint KOT & Customer Receipt Modal */}
      {reprintOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Printer className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                    Reprint Order #{reprintOrder.orderId}
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    Receipt no. : {reprintOrder.receiptNumber} &bull;{" "}
                    {reprintOrder.tableNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReprintOrder(null)}
                aria-label="Close reprint modal"
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Tabs: Kitchen / Customer */}
              <div className="grid grid-cols-2 gap-1.5 bg-gray-100 dark:bg-[#1e2722] p-1 rounded-xl max-w-90 mx-auto w-full text-xs">
                <button
                  type="button"
                  onClick={() => setReprintTab("kitchen")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
                    reprintTab === "kitchen"
                      ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <ChefHat className="w-3.5 h-3.5" />
                  <span>Kitchen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReprintTab("customer")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
                    reprintTab === "customer"
                      ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Customer</span>
                </button>
              </div>

              {reprintNotice && (
                <div className="max-w-90 mx-auto w-full px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold flex items-center gap-2">
                  <Printer className="w-3.5 h-3.5 shrink-0" />
                  <span>{reprintNotice}</span>
                </div>
              )}

              {(() => {
                const isOffPremise =
                  reprintOrder.tableNumber === "Takeaway" ||
                  reprintOrder.tableNumber === "Delivery";
                const customerInfo = {
                  name: reprintOrder.customerName,
                  table: reprintOrder.tableNumber,
                  orderType: isOffPremise
                    ? reprintOrder.tableNumber
                    : "Dine in",
                };
                const totalUnits = Math.max(
                  1,
                  (reprintOrder.items || []).reduce(
                    (sum, i) => sum + (i.qty || 1),
                    0,
                  ),
                );
                const fallbackUnitPrice = Math.round(
                  Number(reprintOrder.total || 0) / totalUnits,
                );
                const mappedItems = (reprintOrder.items || []).map((item) => ({
                  name: item.name,
                  quantity: item.qty || 1,
                  notes: item.notes || "",
                  price: item.price ?? fallbackUnitPrice,
                }));
                const totals = {
                  subtotal: reprintOrder.subtotal ?? reprintOrder.total,
                  tax: reprintOrder.tax ?? 0,
                  taxRate: reprintOrder.taxRate ?? 8,
                  discount: reprintOrder.discount ?? 0,
                  total: reprintOrder.total,
                };

                return (
                  <div className="space-y-4">
                    {reprintTab === "kitchen" && (
                      <KitchenReceipt
                        receiptNumber={reprintOrder.receiptNumber}
                        orderId={reprintOrder.orderId}
                        customerInfo={customerInfo}
                        cartItems={mappedItems}
                      />
                    )}
                    {reprintTab === "customer" && (
                      <PosReceipt
                        receiptNumber={reprintOrder.receiptNumber}
                        orderId={reprintOrder.orderId}
                        customerInfo={customerInfo}
                        cartItems={mappedItems}
                        totals={totals}
                        paymentMethod={reprintOrder.paymentMethod || "card"}
                      />
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="px-6 py-4 border-t border-gray-100 dark:border-[#27352d] flex gap-3">
              <button
                type="button"
                onClick={() => setReprintOrder(null)}
                className="flex-1 py-2.5 border border-gray-200 dark:border-[#2c3b32] rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1e2722] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleReprintKot}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1d3d2c] text-white rounded-xl text-xs font-semibold transition shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>
                  {reprintTab === "kitchen"
                    ? "Reprint Kitchen KOT"
                    : "Reprint POS Terminal KOT"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
