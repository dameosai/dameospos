"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Lock,
  Search,
  Calendar,
  Clock,
  FileText,
  UserCheck,
  Flame,
  CheckCircle2,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import { LOGGED_IN_AGENT, getStoredAgentHistory } from "./ordersStore";

export default function HistoryTable() {
  const [historyLogs, setHistoryLogs] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All Logs");
  const [search, setSearch] = useState("");
  const [showImmutabilityAlert, setShowImmutabilityAlert] = useState(false);

  // Load kitchen status-update logs on mount & subscribe to updates
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setHistoryLogs(getStoredAgentHistory());
      }
    });

    const handleUpdate = () => {
      setHistoryLogs(getStoredAgentHistory());
    };

    window.addEventListener("DameosPOS_pos_data_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      cancelled = true;
      window.removeEventListener("DameosPOS_pos_data_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return historyLogs.filter((log) => {
      const matchSearch =
        !q ||
        (log.orderId && log.orderId.toLowerCase().includes(q)) ||
        (log.tableNumber && log.tableNumber.toLowerCase().includes(q)) ||
        (log.posAgentName && log.posAgentName.toLowerCase().includes(q)) ||
        (log.posAgentId && log.posAgentId.toLowerCase().includes(q)) ||
        (log.customerName && log.customerName.toLowerCase().includes(q)) ||
        (log.date && log.date.toLowerCase().includes(q));

      const matchFilter =
        statusFilter === "All Logs" ||
        (statusFilter === "Cooking Updates" && log.newStatus === "Cooking") ||
        (statusFilter === "Completed Updates" && log.newStatus === "Completed");

      return matchSearch && matchFilter;
    });
  }, [historyLogs, search, statusFilter]);

  const cookingUpdatesCount = historyLogs.filter(
    (log) => log.newStatus === "Cooking"
  ).length;
  const completedUpdatesCount = historyLogs.filter(
    (log) => log.newStatus === "Completed"
  ).length;

  return (
    <div className="space-y-6">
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
              Assigned: <span className="font-semibold text-gray-700 dark:text-gray-300">{LOGGED_IN_AGENT.role}</span> &bull; Kitchen Status-Update Audit Log
            </p>
          </div>
        </div>

        {/* Authenticated Session State Indicator */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] px-3.5 py-2 rounded-2xl text-xs">
          <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="text-left leading-tight">
            <span className="block font-bold text-gray-800 dark:text-gray-200">
              Kitchen Activity Log
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400">
              Shows orders you updated to Cooking or Completed
            </span>
          </div>
        </div>
      </div>

      {/* Security & Immutability Notice */}
      <div className="bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/90 dark:border-amber-900/40 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
        <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
          <span className="font-bold">Non-Deletable Kitchen Status Logs: </span>
          Every status update performed by Kitchen Agent <strong>{LOGGED_IN_AGENT.name} ({LOGGED_IN_AGENT.id})</strong> — transitioning multi-agent orders to <strong>Cooking</strong> or <strong>Completed</strong> — is permanently logged here and <strong>cannot be deleted or altered</strong>.
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#254d38] text-white flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
              Total Status Updates Logged
            </span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {historyLogs.length} Logged
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
              Updated to Cooking
            </span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {cookingUpdatesCount} Orders
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
              Updated to Completed
            </span>
            <span className="text-xl font-bold text-gray-900 dark:text-white block leading-tight">
              {completedUpdatesCount} Orders
            </span>
          </div>
        </div>
      </div>

      {/* History List / Table Container */}
      <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-xs space-y-4 transition-colors">
        {/* Controls row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-[#27352d]">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
              <span>Kitchen Status Update History List</span>
            </h3>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Showing all orders updated by {LOGGED_IN_AGENT.name} ({LOGGED_IN_AGENT.id})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-[#1e2722] p-1 rounded-xl border border-gray-200 dark:border-[#27352d]">
              {["All Logs", "Cooking Updates", "Completed Updates"].map((tab) => (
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

            {/* Search bar */}
            <div className="relative w-64 max-w-full">
              <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search order, table, POS agent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-xl pl-9 pr-3 py-1.5 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 transition"
              />
            </div>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-[#27352d]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/80 dark:bg-[#121915] border-b border-gray-200 dark:border-[#27352d] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Order ID &amp; Log</th>
                <th className="py-3 px-4">Table &amp; Guest</th>
                <th className="py-3 px-4">Generated By (POS Agent)</th>
                <th className="py-3 px-4">Status Updated By Kitchen</th>
                <th className="py-3 px-4">Ordered Items</th>
                <th className="py-3 px-4">Updated Time &amp; Date</th>
                <th className="py-3 px-4 text-center">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#27352d]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-gray-400 dark:text-gray-500 text-xs"
                  >
                    No status update logs found matching your filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isCompletedUpdate = log.newStatus === "Completed";
                  return (
                    <tr
                      key={log.logId || `${log.orderId}-${log.time}`}
                      className="hover:bg-[#fbfbfa] dark:hover:bg-[#1e2722] transition-colors"
                    >
                      {/* Order ID & Log ID */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-extrabold text-[11px] px-2.5 py-1 rounded-md font-mono inline-flex items-center bg-gray-100 dark:bg-[#1e2722] text-[#254d38] dark:text-emerald-400">
                          #{log.orderId}
                        </span>
                        <span className="block text-[10px] font-mono text-gray-400 dark:text-gray-500 mt-1">
                          {log.logId}
                        </span>
                      </td>

                      {/* Table & Guest */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-gray-900 dark:text-gray-100 block">
                          {log.tableNumber}
                        </span>
                        <span className="text-[11px] text-gray-500 dark:text-gray-400">
                          Guest: {log.customerName || "Walk-in"}
                        </span>
                      </td>

                      {/* Generated By (POS Agent) */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0">
                            {(log.posAgentName || "A").charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 dark:text-gray-100 block leading-tight">
                              {log.posAgentName}
                            </span>
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold font-mono bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-800 inline-block">
                                ID: {log.posAgentId}
                              </span>
                              <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                {log.posTerminal || "Terminal 01"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Status Updated By Kitchen */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                              isCompletedUpdate
                                ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
                                : "bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800"
                            }`}
                          >
                            {isCompletedUpdate ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Flame className="w-3.5 h-3.5" />
                            )}
                            <span>{log.previousStatus}</span>
                            <ArrowRight className="w-3 h-3" />
                            <span>{log.newStatus}</span>
                          </span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400">
                            By {log.kitchenAgentName} ({log.kitchenAgentId})
                          </span>
                        </div>
                      </td>

                      {/* Ordered Items */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="text-[11px] text-gray-700 dark:text-gray-300 font-medium line-clamp-2">
                          {(log.items || [])
                            .map((i) => `${i.name} (x${i.qty})`)
                            .join(", ")}
                        </div>
                        {log.receiptNumber && (
                          <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500 block mt-0.5">
                            Receipt: {log.receiptNumber}
                          </span>
                        )}
                      </td>

                      {/* Updated Time & Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 font-semibold text-gray-900 dark:text-gray-100">
                          <Clock className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                          <span>{log.time}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          <span>{log.date}</span>
                        </div>
                      </td>

                      {/* Non-Deletable Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => setShowImmutabilityAlert(true)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-semibold border cursor-not-allowed transition bg-gray-100 dark:bg-[#1e2722] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-[#27352d] hover:bg-amber-100 dark:hover:bg-amber-950/40"
                          title="Kitchen audit logs are permanent and non-deletable"
                        >
                          <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          <span>Non-Deletable</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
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
              This status update log was permanently recorded under Kitchen Agent ID{" "}
              <strong>{LOGGED_IN_AGENT.id}</strong>. In accordance with restaurant kitchen audit regulations, status logs cannot be deleted or modified.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowImmutabilityAlert(false)}
                className="w-full py-2.5 bg-[#254d38] dark:bg-[#27533c] text-white text-xs font-semibold rounded-xl hover:bg-[#1d3d2c] transition cursor-pointer"
              >
                Understood &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
