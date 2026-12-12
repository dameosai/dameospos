"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Utensils,
  Clock,
  Flame,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Users,
  Ban,
  FileCheck,
  ArrowRight,
  UserCheck,
  CalendarDays,
  Printer,
  ChefHat,
  Receipt,
  X,
} from "lucide-react";
import KitchenReceipt from "./KitchenReceipt";
import PosReceipt from "./PosReceipt";
import {
  LOGGED_IN_AGENT,
  getStoredAgentOrders,
  cancelOrderAndGenerateHistory,
} from "./ordersStore";
import {
  getStoredReservations,
  RESERVATIONS_UPDATED_EVENT,
} from "./reservationStore";

export default function OrdersView() {
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState("Customer changed mind");
  const [cancellationNotice, setCancellationNotice] = useState(null);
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

  const handleConfirmCancel = async () => {
    if (!cancellingOrderId) return;

    try {
      await cancelOrderAndGenerateHistory(cancellingOrderId, cancelReason);
    } catch (e) {
      alert(e.message);
      return;
    }
    setOrders(getStoredAgentOrders());

    setCancellationNotice({
      orderId: cancellingOrderId,
      reason: cancelReason,
    });

    setCancellingOrderId(null);

    setTimeout(() => {
      setCancellationNotice(null);
    }, 6000);
  };

  const findReservationForOrder = (order) => {
    return reservations.find(
      (r) =>
        (order.reservationId && r.id === order.reservationId) ||
        (r.table === order.tableNumber &&
          ["Seated", "Confirmed", "Reserved"].includes(r.status)),
    );
  };

  const filteredOrders = orders.filter((o) => {
    const linkedRes = findReservationForOrder(o);
    const matchSearch =
      o.orderId.toLowerCase().includes(search.toLowerCase()) ||
      (o.receiptNumber &&
        o.receiptNumber.toLowerCase().includes(search.toLowerCase())) ||
      o.tableNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (linkedRes && linkedRes.id.toLowerCase().includes(search.toLowerCase()));

    const matchStatus =
      statusFilter === "All" ||
      (statusFilter === "Delivered" &&
        (o.status === "Delivered" || o.status === "Delivered/Sent")) ||
      o.status.toLowerCase() === statusFilter.toLowerCase();

    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-900";
      case "cooking":
        return "bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-900";
      case "delivered":
      case "delivered/sent":
        return "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-900";
      case "cancelled":
        return "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-300 dark:border-red-900";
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
      case "delivered":
      case "delivered/sent":
        return (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        );
      case "cancelled":
        return (
          <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {cancellationNotice && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-900/60 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <FileCheck className="w-4 h-4" />
            </div>
            <div className="text-xs text-emerald-950 dark:text-emerald-200">
              <span className="font-bold">Cancellation History Logged: </span>
              Order <strong>#{cancellationNotice.orderId}</strong> was
              cancelled. A permanent audit record has been automatically
              generated in your History!
            </div>
          </div>
          <Link
            href="/cafe-demo/pos/history"
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 dark:text-emerald-400 hover:underline shrink-0"
          >
            <span>View History</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Fixed Agent Credentials Header */}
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
                POS ID: {LOGGED_IN_AGENT.id}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Assigned:{" "}
              <span className="font-semibold text-gray-700 dark:text-gray-300">
                {LOGGED_IN_AGENT.role}
              </span>{" "}
              &bull; Showing Your Active Table Orders
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] px-3.5 py-2 rounded-2xl text-xs">
          <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="text-left leading-tight">
            <span className="block font-bold text-gray-800 dark:text-gray-200">
              Your Orders Only
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400">
              Other cashiers&apos; tables are separated
            </span>
          </div>
        </div>
      </div>

      {/* Header Bar & Search/Filter Controls */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#254d38] dark:text-emerald-400" />
            <span>Active Orders ({LOGGED_IN_AGENT.name})</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Monitor real-time status of your orders. Action option is limited to
            Order Cancellation.
          </p>
        </div>

        {/* Filter Pills and Search */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search bar */}
          <div className="relative w-56 max-w-full">
            <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search table or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-xl pl-9 pr-3 py-1.5 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 transition"
            />
          </div>

          {/* Status Tab buttons */}
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-[#1e2722] p-1 rounded-xl border border-gray-200 dark:border-[#27352d]">
            {["All", "Pending", "Cooking", "Delivered", "Cancelled"].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    statusFilter === tab
                      ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Linked Table Reservations Strip */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-gray-200">
              Active Table Reservations ({reservations.length})
            </h2>
          </div>
          <Link
            href="/cafe-demo/pos/reservation"
            className="text-xs font-semibold text-[#254d38] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Manage Reservations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {reservations.slice(0, 4).map((res) => (
            <div
              key={res.id}
              className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-[#254d38] dark:text-emerald-400">
                    {res.id}
                  </span>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    •
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white truncate">
                    {res.table}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 dark:text-gray-300 truncate mt-0.5">
                  {res.guestName} ({res.partySize}p)
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-[10px] font-semibold text-gray-500 dark:text-gray-400">
                  {res.time}
                </span>
                <span
                  className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold ${
                    res.status === "Seated"
                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {res.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-12 text-center text-gray-400 dark:text-gray-500 text-xs">
            No active orders for {LOGGED_IN_AGENT.name} under &quot;
            {statusFilter}&quot; status.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isCancelled = order.status === "Cancelled";
            const linkedReservation = findReservationForOrder(order);

            return (
              <div
                key={order.orderId}
                className={`bg-white dark:bg-[#161d19] border rounded-3xl p-5 shadow-xs flex flex-col justify-between transition-all hover:shadow-md ${
                  isCancelled
                    ? "border-red-200 dark:border-red-950/60 opacity-75 bg-red-50/20 dark:bg-red-950/10"
                    : order.status === "Cooking"
                      ? "border-blue-200 dark:border-blue-900/60 ring-1 ring-blue-100 dark:ring-blue-950"
                      : order.status === "Pending"
                        ? "border-amber-200 dark:border-amber-900/60 ring-1 ring-amber-100 dark:ring-amber-950"
                        : "border-gray-200/80 dark:border-[#27352d]"
                }`}
              >
                {/* Card Top: Order ID, Table Number, Status */}
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-gray-100 dark:border-[#27352d] pb-3">
                    <div>
                      <div className="space-y-0.5 mb-1 font-mono text-[11px]">
                        <span className="block font-bold text-gray-700 dark:text-gray-200">
                          Order ID :{" "}
                          <span className="text-[#254d38] dark:text-emerald-400">
                            {order.orderId}
                          </span>
                        </span>
                        <span className="block font-semibold text-gray-500 dark:text-gray-400">
                          Receipt no. : {order.receiptNumber || "N/A"}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-gray-900 dark:text-white leading-tight">
                        {order.tableNumber}
                      </h3>
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">
                        Guest: {order.customerName}
                      </span>
                      {linkedReservation && (
                        <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30 text-[10px] font-semibold">
                          <CalendarDays className="w-3 h-3" />
                          <span>
                            {linkedReservation.id} &bull;{" "}
                            {linkedReservation.time} ({linkedReservation.status}
                            )
                          </span>
                        </span>
                      )}
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-2xs ${getStatusBadge(
                        order.status,
                      )}`}
                    >
                      {getStatusIcon(order.status)}
                      <span>{order.status}</span>
                    </span>
                  </div>

                  {/* Timing info */}
                  <div className="flex items-center justify-between text-[11px] text-gray-400 dark:text-gray-500 py-2.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Placed at {order.orderTime}
                    </span>
                    <span className="font-semibold text-gray-600 dark:text-gray-300">
                      {order.elapsedMinutes} mins ago
                    </span>
                  </div>

                  {/* Items list */}
                  <div className="space-y-2 py-2">
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
                      Ordered Items:
                    </span>
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-50/80 dark:bg-[#1e2722] border border-gray-100 dark:border-[#27352d] rounded-xl p-2.5 text-xs flex flex-col gap-0.5"
                      >
                        <div className="flex items-center justify-between font-bold text-gray-900 dark:text-gray-100">
                          <span>{item.name}</span>
                          <span className="text-[#254d38] dark:text-emerald-400 font-extrabold">
                            x{item.qty}
                          </span>
                        </div>
                        {item.notes && (
                          <span className="text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200/50 dark:border-amber-900/50 inline-block w-fit mt-1">
                            ⚠️ {item.notes}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Bottom: Total & Cancel Option ONLY */}
                <div className="pt-4 border-t border-gray-100 dark:border-[#27352d] flex flex-col gap-2 mt-2">
                  <div className="flex items-center justify-between text-xs pb-1">
                    <span className="text-gray-500 dark:text-gray-400">
                      Order Total:
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      Rs. {Math.round(order.total).toLocaleString()}
                    </span>
                  </div>

                  {/* Reprint KOT */}
                  <button
                    type="button"
                    onClick={() => openReprintModal(order, "kitchen")}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 dark:border-[#2c3b32] bg-[#fbfbfa] dark:bg-[#1e2722] hover:bg-gray-100 dark:hover:bg-[#25322b] text-gray-700 dark:text-gray-200 text-[11px] font-bold transition cursor-pointer"
                  >
                    <ChefHat className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                    <span>Reprint KOT</span>
                  </button>

                  {/* Cancel Order Button (disabled when Cooking or Delivered) */}
                  {!isCancelled ? (
                    (() => {
                      const isCancelDisabled = [
                        "cooking",
                        "delivered",
                        "delivered/sent",
                      ].includes(order.status.toLowerCase());
                      return (
                        <button
                          type="button"
                          disabled={isCancelDisabled}
                          onClick={() => {
                            if (!isCancelDisabled) {
                              setCancellingOrderId(order.orderId);
                            }
                          }}
                          title={
                            isCancelDisabled
                              ? `Cannot cancel an order that is ${order.status}`
                              : "Cancel Order"
                          }
                          className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border text-xs font-bold transition shadow-2xs ${
                            isCancelDisabled
                              ? "border-gray-200 dark:border-[#27352d] bg-gray-100 dark:bg-[#1e2722] text-gray-400 dark:text-gray-500 opacity-60 cursor-not-allowed shadow-none"
                              : "border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 active:scale-98 text-red-600 dark:text-red-300 cursor-pointer"
                          }`}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>
                            {isCancelDisabled
                              ? `Cancel Disabled (${order.status})`
                              : "Cancel Order"}
                          </span>
                        </button>
                      );
                    })()
                  ) : (
                    <div className="py-2.5 px-3 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 rounded-xl text-xs font-semibold border border-red-200 dark:border-red-900 text-center flex items-center justify-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Order Cancelled & Audit History Generated</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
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

      {/* Cancel Order Confirmation Modal */}
      {cancellingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Cancel Order #{cancellingOrderId}?
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Cancelling this order will stop kitchen prep and{" "}
                <strong>
                  automatically log an immutable audit history record
                </strong>{" "}
                under your POS Agent ID ({LOGGED_IN_AGENT.id}).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Reason for Cancellation:
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2.5 border border-gray-200 dark:border-[#2c3b32] bg-white dark:bg-[#1e2722] text-xs text-gray-800 dark:text-gray-100 rounded-xl focus:outline-none focus:border-red-400 cursor-pointer"
              >
                <option
                  value="Customer changed mind"
                  className="dark:bg-[#161d19]"
                >
                  Customer changed mind
                </option>
                <option value="Duplicate entry" className="dark:bg-[#161d19]">
                  Duplicate order entry
                </option>
                <option
                  value="Item ingredient out of stock"
                  className="dark:bg-[#161d19]"
                >
                  Item ingredient out of stock
                </option>
                <option
                  value="Customer walked out"
                  className="dark:bg-[#161d19]"
                >
                  Customer left restaurant
                </option>
              </select>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancellingOrderId(null)}
                className="flex-1 py-2.5 border border-gray-200 dark:border-[#2c3b32] rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1e2722] cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold transition shadow-xs cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
