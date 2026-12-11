"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { 
  ShieldCheck, 
  Lock, 
  Search, 
  Calendar, 
  Clock, 
  Receipt, 
  FileText, 
  DollarSign,
  UserCheck,
  XCircle
} from "lucide-react";
import { LOGGED_IN_AGENT, getStoredAgentHistory } from "./ordersStore";

export default function HistoryTable() {
  const [historyOrders, setHistoryOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [showImmutabilityAlert, setShowImmutabilityAlert] = useState(false);

  // Load agent history on mount & subscribe to updates
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setHistoryOrders(getStoredAgentHistory());
      }
    });

    const handleUpdate = () => {
      setHistoryOrders(getStoredAgentHistory());
    };

    window.addEventListener("DameosPOS_pos_data_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      cancelled = true;
      window.removeEventListener("DameosPOS_pos_data_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const filteredOrders = useMemo(() => {
    return historyOrders.filter((ord) => {
      return (
        ord.orderId.toLowerCase().includes(search.toLowerCase()) ||
        ord.tableNumber.toLowerCase().includes(search.toLowerCase()) ||
        ord.date.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [historyOrders, search]);

  const totalSettledRevenue = historyOrders
    .filter((o) => !o.isCancelled)
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const cancelledCount = historyOrders.filter((o) => o.isCancelled).length;

  return (
    <div className="space-y-6">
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
              Assigned: <span className="font-semibold text-gray-700 dark:text-gray-300">{LOGGED_IN_AGENT.role}</span> &bull; Terminal 01 Session Verified
            </p>
          </div>
        </div>

        {/* Locked Session State Indicator */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] px-3.5 py-2 rounded-2xl text-xs">
          <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="text-left leading-tight">
            <span className="block font-bold text-gray-800 dark:text-gray-200">Authenticated Terminal</span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400">Restricted to your POS records only</span>
          </div>
        </div>
      </div>

      {/* Security & Immutability Notice */}
      <div className="bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/90 dark:border-amber-900/40 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
        <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
          <span className="font-bold">Non-Deletable Agent History: </span>
          All records for POS Agent <strong>{LOGGED_IN_AGENT.name} ({LOGGED_IN_AGENT.id})</strong> — including completed orders and automatically logged cancellations — are permanent audit records. In compliance with dining audit regulations, historical logs <strong>cannot be deleted, modified, or cleared</strong>.
        </div>
      </div>

      {/* KPI Cards for Current Agent */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#254d38] text-white flex items-center justify-center">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">Your Total Records</span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {historyOrders.length} Logged
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">Your Settled Sales</span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              Rs. {Math.round(totalSettledRevenue).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">Logged Cancellations</span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {cancelledCount} Audit Records
            </span>
          </div>
        </div>
      </div>

      {/* History Table Container */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-xs space-y-4 transition-colors">
        {/* Controls row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-[#27352d]">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
              <span>Orders & Cancellation History Table</span>
            </h3>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Showing records exclusively for Agent {LOGGED_IN_AGENT.name} ({LOGGED_IN_AGENT.id})
            </span>
          </div>

          {/* Search bar */}
          <div className="relative w-64 max-w-full">
            <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search your order ID or table..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-xl pl-9 pr-3 py-1.5 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 transition"
            />
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-[#27352d]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/80 dark:bg-[#121915] border-b border-gray-200 dark:border-[#27352d] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Table Number</th>
                <th className="py-3 px-4">POS Agent & ID</th>
                <th className="py-3 px-4">Time & Date</th>
                <th className="py-3 px-4">Items / Reason</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4 text-center">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#27352d]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 dark:text-gray-500 text-xs">
                    No order history found for {LOGGED_IN_AGENT.name}.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.orderId} className={`transition-colors ${ord.isCancelled ? "bg-red-50/30 dark:bg-red-950/20 hover:bg-red-50/50 dark:hover:bg-red-950/30" : "hover:bg-[#fbfbfa] dark:hover:bg-[#1e2722]"}`}>
                    {/* Order ID */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`font-extrabold text-[11px] px-2.5 py-1 rounded-md font-mono inline-flex items-center gap-1 ${
                        ord.isCancelled
                          ? "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300"
                          : "bg-gray-100 dark:bg-[#1e2722] text-gray-900 dark:text-gray-200"
                      }`}>
                        <span className={ord.isCancelled ? "text-red-700 dark:text-red-300" : "text-[#254d38] dark:text-emerald-400"}>
                          {ord.orderId}
                        </span>
                      </span>
                    </td>

                    {/* Table Number */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-gray-900 dark:text-gray-100 block">{ord.tableNumber}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500">Terminal 01</span>
                    </td>

                    {/* POS Agent Name and Agent ID */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0">
                          {ord.agentName.charAt(0)}
                        </div>
                        <div>
                          <span className="font-bold text-gray-900 dark:text-gray-100 block leading-tight">
                            {ord.agentName}
                          </span>
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold font-mono bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-800 inline-block mt-0.5">
                            ID: {ord.agentId}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Time & Date */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 font-semibold text-gray-900 dark:text-gray-100">
                        <Clock className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                        <span>{ord.time}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span>{ord.date}</span>
                      </div>
                    </td>

                    {/* Items or Cancellation Details */}
                    <td className="py-3.5 px-4 max-w-xs">
                      {ord.isCancelled ? (
                        <div>
                          <span className="text-red-700 dark:text-red-400 font-bold block text-[11px]">
                            ⚠️ Cancellation Logged
                          </span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400">
                            Reason: {ord.cancelReason || "Cancelled by POS Agent"}
                          </span>
                        </div>
                      ) : (
                        <div>
                          <div className="text-[11px] text-gray-700 dark:text-gray-300 truncate font-medium">
                            {ord.items.map((i) => `${i.name} (x${i.qty})`).join(", ")}
                          </div>
                          <span className="text-[10px] text-gray-400 dark:text-gray-500 block mt-0.5">
                            {ord.paymentMethod}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4">
                      <span className={`text-sm font-bold block ${ord.isCancelled ? "text-gray-400 dark:text-gray-500 line-through" : "text-gray-900 dark:text-gray-100"}`}>
                        Rs. {Math.round(ord.total).toLocaleString()}
                      </span>
                      <span className={`text-[10px] font-medium ${ord.isCancelled ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                        {ord.isCancelled ? "Voided / Cancelled" : "Settled & Paid"}
                      </span>
                    </td>

                    {/* Non-Deletable Badge */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setShowImmutabilityAlert(true)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-semibold border cursor-not-allowed transition ${
                          ord.isCancelled
                            ? "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900"
                            : "bg-gray-100 dark:bg-[#1e2722] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-[#27352d] hover:bg-amber-100 dark:hover:bg-amber-950/40"
                        }`}
                        title="Historical orders are permanent and not deletable"
                      >
                        <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        <span>Non-Deletable</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Immutability Modal Popup */}
      {showImmutabilityAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-center transition-colors">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Audit Record Cannot Be Deleted
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              This order and its cancellation log were permanently recorded under Agent ID <strong>{LOGGED_IN_AGENT.id}</strong>. In accordance with restaurant financial regulations, completed order history cannot be deleted or purged by any agent.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowImmutabilityAlert(false)}
                className="w-full py-2.5 bg-[#254d38] dark:bg-[#27533c] text-white text-xs font-semibold rounded-xl hover:bg-[#1d3d2c] transition cursor-pointer"
              >
                Understood & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
