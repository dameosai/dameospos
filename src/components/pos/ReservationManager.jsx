"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  Plus,
  Search,
  UtensilsCrossed,
  ArrowRight,
  Filter,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
} from "lucide-react";
import {
  INITIAL_TABLES,
  INITIAL_RESERVATIONS,
  getStoredTables,
  saveStoredTables,
  getStoredReservations,
  saveStoredReservations,
} from "./reservationStore";

export { INITIAL_TABLES, INITIAL_RESERVATIONS };

export default function ReservationManager() {
  const [tables, setTables] = useState(INITIAL_TABLES);
  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS);

  useEffect(() => {
    const sync = () => {
      setTables(getStoredTables());
      setReservations(getStoredReservations());
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const [selectedSection, setSelectedSection] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // New reservation form state
  const [newRes, setNewRes] = useState({
    guestName: "",
    phone: "",
    email: "",
    partySize: 2,
    table: "",
    time: "1:00 PM",
    date: "Today",
    notes: "",
  });

  const availableCount = tables.filter((t) => t.status === "Available").length;
  const occupiedCount = tables.filter((t) => t.status === "Occupied").length;
  const reservedCount = tables.filter((t) => t.status === "Reserved").length;

  const handleAddReservation = (e) => {
    e.preventDefault();
    const assigned = tables.find((t) => t.name === newRes.table);
    if (!newRes.guestName || !assigned || assigned.status !== "Available")
      return alert("Choose an available table");

    const resEntry = {
      id: crypto.randomUUID(),
      section: assigned.section,
      ...newRes,
      status: "Confirmed",
    };

    const nextReservations = [resEntry, ...reservations];
    setReservations(nextReservations);
    saveStoredReservations(nextReservations);

    // Update table status to Reserved
    const nextTables = tables.map((t) =>
      t.name === newRes.table
        ? {
            ...t,
            status: "Reserved",
            reservedFor: `${newRes.guestName} - ${newRes.time}`,
          }
        : t,
    );
    setTables(nextTables);
    saveStoredTables(nextTables);

    setIsNewModalOpen(false);
    setNewRes({
      guestName: "",
      phone: "",
      email: "",
      partySize: 2,
      table: "",
      time: "1:00 PM",
      date: "Today",
      notes: "",
    });
  };

  const handleSeatGuest = (resId, tableName, guestName) => {
    const nextReservations = reservations.map((r) =>
      r.id === resId ? { ...r, status: "Seated" } : r,
    );
    setReservations(nextReservations);
    saveStoredReservations(nextReservations);

    const nextTables = tables.map((t) =>
      t.name === tableName
        ? {
            ...t,
            status: "Occupied",
            currentGuest: guestName,
            reservedFor: null,
          }
        : t,
    );
    setTables(nextTables);
    saveStoredTables(nextTables);
  };

  const filteredReservations = reservations.filter(
    (r) =>
      r.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.table.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.phone.includes(searchQuery),
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 transition-colors duration-200">
      {/* Top Banner & Stats */}
      <div className="p-6 bg-white dark:bg-[#161d19] border-b border-gray-200/80 dark:border-[#27352d]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              Table Reservations & Floor Plan
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Manage dining room availability, seat guests, and link
              reservations directly to POS orders.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsNewModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#254d38] hover:bg-[#1c3c2b] dark:bg-[#27533c] dark:hover:bg-[#30684b] text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              <Plus className="w-4 h-4" />
              <span>New Reservation</span>
            </button>
          </div>
        </div>

        {/* Quick status counter pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          <div className="bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 rounded-2xl p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#254d38] text-white flex items-center justify-center font-bold text-sm">
              {availableCount}
            </div>
            <div>
              <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                Available Tables
              </span>
              <span className="block text-sm font-bold text-gray-900 dark:text-white">
                Ready for Seating
              </span>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40 rounded-2xl p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              {occupiedCount}
            </div>
            <div>
              <span className="text-[11px] text-blue-700 dark:text-blue-300 font-medium">
                Occupied Tables
              </span>
              <span className="block text-sm font-bold text-gray-900 dark:text-white">
                Active Dining
              </span>
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 rounded-2xl p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-sm">
              {reservedCount}
            </div>
            <div>
              <span className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                Upcoming Bookings
              </span>
              <span className="block text-sm font-bold text-gray-900 dark:text-white">
                Reserved
              </span>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-[#1e2722] border border-gray-200 dark:border-[#27352d] rounded-2xl p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-700 dark:bg-gray-600 text-white flex items-center justify-center font-bold text-sm">
              {tables.length}
            </div>
            <div>
              <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                Total Tables
              </span>
              <span className="block text-sm font-bold text-gray-900 dark:text-white">
                Capacity ~42 Guests
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dual Grid View: Floor Layout & Booking List */}
      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Table Grid / Floor Plan (7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
              <span>Dining Room Floor Plan</span>
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>{" "}
                Available
              </span>
              <span className="flex items-center gap-1 ml-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>{" "}
                Occupied
              </span>
              <span className="flex items-center gap-1 ml-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>{" "}
                Reserved
              </span>
            </div>
          </div>

          {/* Tables Map Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 flex-1">
            {tables.map((table) => {
              const isOccupied = table.status === "Occupied";
              const isReserved = table.status === "Reserved";
              const isAvailable = table.status === "Available";

              return (
                <div
                  key={table.id}
                  className={`rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                    isOccupied
                      ? "bg-blue-50/60 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/40"
                      : isReserved
                        ? "bg-amber-50/60 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/40"
                        : "bg-[#fbfbfa] dark:bg-[#1a231f] border-gray-200/80 dark:border-gray-800 hover:border-[#254d38] dark:hover:border-emerald-600"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-sm font-bold text-gray-900 dark:text-white block">
                        {table.name}
                      </span>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">
                        {table.section} &bull; {table.capacity} Seats
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isOccupied
                          ? "bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200"
                          : isReserved
                            ? "bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200"
                            : "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200"
                      }`}
                    >
                      {table.status}
                    </span>
                  </div>

                  {/* Active guest / Reservation info */}
                  <div className="mt-3 pt-2 border-t border-gray-200/60 dark:border-gray-800 text-xs">
                    {isOccupied ? (
                      <div>
                        <span className="text-gray-500 dark:text-gray-400 text-[10px] block">
                          Seated Guest:
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-white truncate block">
                          {table.currentGuest}
                        </span>
                        <Link
                          href={`/cafe-demo/pos/pos?table=${encodeURIComponent(table.name)}&customer=${encodeURIComponent(
                            table.currentGuest || "",
                          )}`}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#254d38] dark:text-emerald-400 hover:underline"
                        >
                          <span>Open POS Order</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    ) : isReserved ? (
                      <div>
                        <span className="text-gray-500 dark:text-gray-400 text-[10px] block">
                          Booking:
                        </span>
                        <span className="font-medium text-amber-900 dark:text-amber-300 truncate block">
                          {table.reservedFor}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-gray-400 dark:text-gray-500">
                        <span className="text-[11px]">Ready for walk-in</span>
                        <Link
                          href={`/cafe-demo/pos/pos?table=${encodeURIComponent(table.name)}`}
                          className="text-[11px] font-semibold text-[#254d38] dark:text-emerald-400 hover:underline"
                        >
                          Seat & Order
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Scheduled Bookings List (5 Cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
              <span>Today&apos;s Reservations</span>
            </h2>
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              {reservations.length} Bookings
            </span>
          </div>

          {/* Search bar */}
          <div className="relative mb-4">
            <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, table or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-xl pl-9 pr-3 py-2 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 focus:bg-white dark:focus:bg-[#161d19] transition"
            />
          </div>

          {/* List of bookings */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {filteredReservations.map((res) => (
              <div
                key={res.id}
                className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-3.5 hover:shadow-2xs transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                      {res.guestName}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {res.time}
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1 font-semibold text-gray-800 dark:text-gray-200">
                        {res.table}
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" /> {res.partySize} Guests
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      res.status === "Seated"
                        ? "bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200"
                        : "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200"
                    }`}
                  >
                    {res.status}
                  </span>
                </div>

                {res.notes && (
                  <p className="text-[11px] text-gray-600 dark:text-gray-300 bg-white dark:bg-[#151c18] border border-gray-100 dark:border-gray-800 rounded-lg p-2 mt-2">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      Note:{" "}
                    </span>
                    {res.notes}
                  </p>
                )}

                {/* Actions */}
                <div className="mt-3 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">
                    {res.phone}
                  </span>

                  <div className="flex items-center gap-2">
                    {res.status !== "Seated" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSeatGuest(res.id, res.table, res.guestName)
                        }
                        className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-lg text-xs font-semibold transition"
                      >
                        Check In & Seat
                      </button>
                    )}
                    <Link
                      href={`/cafe-demo/pos/pos?table=${encodeURIComponent(res.table)}&customer=${encodeURIComponent(
                        res.guestName,
                      )}`}
                      className="flex items-center gap-1 px-3 py-1 bg-[#254d38] hover:bg-[#1c3c2b] dark:bg-[#2e6247] dark:hover:bg-[#254d38] text-white rounded-lg text-xs font-semibold transition shadow-2xs"
                    >
                      <span>Take Order</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* New Reservation Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#151c18] border border-gray-100 dark:border-gray-800 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Create Table Reservation
              </h3>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-semibold"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleAddReservation}
              className="p-6 space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Guest Full Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Leonardo DiCaprio"
                  value={newRes.guestName}
                  onChange={(e) =>
                    setNewRes({ ...newRes, guestName: e.target.value })
                  }
                  className="w-full p-2.5 bg-white dark:bg-[#1a231f] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={newRes.phone}
                    onChange={(e) =>
                      setNewRes({ ...newRes, phone: e.target.value })
                    }
                    className="w-full p-2.5 bg-white dark:bg-[#1a231f] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Party Size (Guests)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={newRes.partySize}
                    onChange={(e) =>
                      setNewRes({
                        ...newRes,
                        partySize: parseInt(e.target.value) || 1,
                      })
                    }
                    className="w-full p-2.5 bg-white dark:bg-[#1a231f] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Assign Table
                  </label>
                  <select
                    value={newRes.table}
                    onChange={(e) =>
                      setNewRes({ ...newRes, table: e.target.value })
                    }
                    className="w-full p-2.5 bg-white dark:bg-[#1a231f] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-600"
                  >
                    <option value="">Select a table</option>
                    {tables.map((t) => (
                      <option
                        key={t.id}
                        value={t.name}
                        className="dark:bg-[#1a231f] dark:text-white"
                      >
                        {t.name} ({t.capacity} seats - {t.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Reservation Time
                  </label>
                  <select
                    value={newRes.time}
                    onChange={(e) =>
                      setNewRes({ ...newRes, time: e.target.value })
                    }
                    className="w-full p-2.5 bg-white dark:bg-[#1a231f] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-600"
                  >
                    <option
                      value="12:00 PM"
                      className="dark:bg-[#1a231f] dark:text-white"
                    >
                      12:00 PM
                    </option>
                    <option
                      value="12:30 PM"
                      className="dark:bg-[#1a231f] dark:text-white"
                    >
                      12:30 PM
                    </option>
                    <option
                      value="1:00 PM"
                      className="dark:bg-[#1a231f] dark:text-white"
                    >
                      1:00 PM
                    </option>
                    <option
                      value="1:30 PM"
                      className="dark:bg-[#1a231f] dark:text-white"
                    >
                      1:30 PM
                    </option>
                    <option
                      value="2:00 PM"
                      className="dark:bg-[#1a231f] dark:text-white"
                    >
                      2:00 PM
                    </option>
                    <option
                      value="6:00 PM"
                      className="dark:bg-[#1a231f] dark:text-white"
                    >
                      6:00 PM
                    </option>
                    <option
                      value="7:30 PM"
                      className="dark:bg-[#1a231f] dark:text-white"
                    >
                      7:30 PM
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Special Requests / Dietary Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. High chair needed, anniversary cake, quiet seating"
                  value={newRes.notes}
                  onChange={(e) =>
                    setNewRes({ ...newRes, notes: e.target.value })
                  }
                  className="w-full p-2.5 bg-white dark:bg-[#1a231f] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#254d38] hover:bg-[#1c3c2b] dark:bg-[#2e6247] dark:hover:bg-[#254d38] text-white rounded-xl font-semibold transition"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
