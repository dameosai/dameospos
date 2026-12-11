"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  Search, 
  Clock, 
  Users, 
  ArrowRight, 
  UtensilsCrossed,
  Edit3,
  Ban,
  X,
  AlertCircle,
  Calendar,
  Filter,
  ChevronDown,
  Check,
  MapPin
} from "lucide-react";

export const MOCK_RESERVATION_TABLE_DATA = [
  {
    id: "RES-801",
    guestName: "Angelina Jolie",
    phone: "+1 (555) 234-5678",
    email: "angelina.jolie@hollywood.com",
    partySize: 4,
    table: "Table 06",
    section: "Window Side",
    date: "Today, Nov 12",
    time: "11:30 AM",
    status: "Seated",
    dietary: "Nuts Allergy, No Tomato",
    notes: "Prefers window seat with natural sunlight",
    isVip: true,
  },
  {
    id: "RES-802",
    guestName: "Sophia Lauren",
    phone: "+1 (555) 876-5432",
    email: "sophia.l@cinema.org",
    partySize: 5,
    table: "Table 04",
    section: "Main Dining",
    date: "Today, Nov 12",
    time: "12:30 PM",
    status: "Confirmed",
    dietary: "Vegetarian",
    notes: "Birthday party, request complimentary candle",
    isVip: false,
  },
  {
    id: "RES-803",
    guestName: "Alexander Hamilton",
    phone: "+1 (555) 987-1234",
    email: "a.hamilton@treasury.gov",
    partySize: 6,
    table: "VIP Booth",
    section: "VIP Lounge",
    date: "Today, Nov 12",
    time: "2:00 PM",
    status: "Confirmed",
    dietary: "Gluten Free",
    notes: "High profile corporate lunch, discreet service",
    isVip: true,
  },
  {
    id: "RES-804",
    guestName: "David Miller",
    phone: "+1 (555) 345-6789",
    email: "david.miller@techcorp.io",
    partySize: 2,
    table: "Table 02",
    section: "Main Dining",
    date: "Today, Nov 12",
    time: "1:00 PM",
    status: "Seated",
    dietary: "Standard",
    notes: "Quick lunch break",
    isVip: false,
  },
  {
    id: "RES-805",
    guestName: "Marcus Aurelius",
    phone: "+1 (555) 456-7890",
    email: "marcus@meditations.org",
    partySize: 2,
    table: "Table 01",
    section: "Main Dining",
    date: "Today, Nov 12",
    time: "6:00 PM",
    status: "Confirmed",
    dietary: "Low Carb",
    notes: "Quiet corner away from speaker",
    isVip: false,
  },
  {
    id: "RES-806",
    guestName: "Emma Watson",
    phone: "+1 (555) 789-0123",
    email: "emma.watson@un.org",
    partySize: 3,
    table: "Table 05",
    section: "Window Side",
    date: "Today, Nov 12",
    time: "7:15 PM",
    status: "Pending",
    dietary: "Vegan, No Dairy",
    notes: "Awaiting phone confirmation",
    isVip: true,
  },
  {
    id: "RES-807",
    guestName: "Robert Downey",
    phone: "+1 (555) 654-3210",
    email: "rdj@stark.com",
    partySize: 8,
    table: "Table 07",
    section: "Patio Terrace",
    date: "Tomorrow, Nov 13",
    time: "1:00 PM",
    status: "Confirmed",
    dietary: "Extra Protein Bowls",
    notes: "Terrace heating lamps requested",
    isVip: true,
  },
];

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return null;
  const match = String(timeStr)
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3] ? match[3].toUpperCase() : null;
  if (period) {
    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
  }
  return hours * 60 + mins;
}

function matchesReservationDate(itemDate, dateFilter, monthDateOptions) {
  if (dateFilter === "All") return true;
  const itemDateLower = String(itemDate || "").toLowerCase();
  const selectedIdx = monthDateOptions.findIndex(
    (o) => o.value === dateFilter || o.iso === dateFilter || o.label === dateFilter
  );
  if (selectedIdx === -1) {
    return itemDateLower.includes(String(dateFilter).toLowerCase());
  }
  const opt = monthDateOptions[selectedIdx];
  if (selectedIdx === 0 && itemDateLower.includes("today")) return true;
  if (selectedIdx === 1 && itemDateLower.includes("tomorrow")) return true;
  return (
    itemDateLower.includes(opt.shortDate.toLowerCase()) ||
    itemDateLower.includes(opt.label.toLowerCase()) ||
    itemDateLower.includes(opt.iso.toLowerCase())
  );
}

function matchesReservationTime(itemTime, timeFilter) {
  if (timeFilter === "All") return true;
  const mins = parseTimeToMinutes(itemTime);
  if (mins === null) return false;
  if (timeFilter === "Morning") return mins < 12 * 60;
  if (timeFilter === "Afternoon") return mins >= 12 * 60 && mins < 17 * 60;
  if (timeFilter === "Evening") return mins >= 17 * 60 && mins < 21 * 60;
  if (timeFilter === "Night") return mins >= 21 * 60;
  const targetMins = parseTimeToMinutes(timeFilter);
  return targetMins !== null ? mins === targetMins : String(itemTime).trim() === timeFilter;
}

function buildMonthDateOptions() {
  const options = [];
  const base = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const shortDate = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const fullDateWithYear = d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    options.push({
      value: i === 0 ? "Today" : i === 1 ? "Tomorrow" : shortDate,
      iso,
      shortDate,
      label: fullDateWithYear,
    });
  }
  return options;
}

function buildTimeOptions() {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    const period = h < 12 ? "AM" : "PM";
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    for (const m of ["00", "30"]) {
      slots.push(`${displayHour}:${m} ${period}`);
    }
  }
  return slots;
}

export default function ReservationTable({ onSelectReservation }) {
  const [data, setData] = useState(MOCK_RESERVATION_TABLE_DATA);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [timeFilter, setTimeFilter] = useState("All");
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
  const [isTimeMenuOpen, setIsTimeMenuOpen] = useState(false);
  const [isSectionMenuOpen, setIsSectionMenuOpen] = useState(false);
  const [isEditDateMenuOpen, setIsEditDateMenuOpen] = useState(false);
  const [isEditTimeMenuOpen, setIsEditTimeMenuOpen] = useState(false);
  const dateMenuRef = useRef(null);
  const timeMenuRef = useRef(null);
  const sectionMenuRef = useRef(null);
  const editDateMenuRef = useRef(null);
  const editTimeMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dateMenuRef.current && !dateMenuRef.current.contains(e.target)) {
        setIsDateMenuOpen(false);
      }
      if (timeMenuRef.current && !timeMenuRef.current.contains(e.target)) {
        setIsTimeMenuOpen(false);
      }
      if (sectionMenuRef.current && !sectionMenuRef.current.contains(e.target)) {
        setIsSectionMenuOpen(false);
      }
      if (editDateMenuRef.current && !editDateMenuRef.current.contains(e.target)) {
        setIsEditDateMenuOpen(false);
      }
      if (editTimeMenuRef.current && !editTimeMenuRef.current.contains(e.target)) {
        setIsEditTimeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Edit Timing Modal state
  const [editingRes, setEditingRes] = useState(null);
  const [editTime, setEditTime] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editNotes, setEditNotes] = useState("");

  // Cancel Confirmation Modal state
  const [cancellingRes, setCancellingRes] = useState(null);
  const [cancelError, setCancelError] = useState("");

  // Check whether reservation is at least 30 minutes in the future (supports 12h & 24h times)
  const canCancelBefore30Mins = (res) => {
    if (!res) return false;
    if (res.status === "Seated" || res.status === "Cancelled") return false;
    const dateLower = (res.date || "").toLowerCase();
    if (dateLower.includes("tomorrow")) return true;

    const rawTime = (res.time || "").trim();
    const match12 = rawTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    const match24 = rawTime.match(/^(\d{1,2}):(\d{2})$/);

    let hours;
    let minutes;
    if (match12) {
      hours = parseInt(match12[1], 10);
      minutes = parseInt(match12[2], 10);
      const meridiem = match12[3].toUpperCase();
      if (meridiem === "PM" && hours !== 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;
    } else if (match24) {
      hours = parseInt(match24[1], 10);
      minutes = parseInt(match24[2], 10);
    } else {
      return true;
    }

    const now = new Date();
    const todayShort = now
      .toLocaleDateString("en-US", { month: "short", day: "numeric" })
      .toLowerCase();
    if (dateLower && !dateLower.includes("today") && !dateLower.includes(todayShort)) {
      return true;
    }

    const target = new Date(now);
    target.setHours(hours, minutes, 0, 0);

    const diffMinutes = (target.getTime() - now.getTime()) / 60000;
    return diffMinutes >= 30;
  };

  const openEditModal = (res) => {
    setEditingRes(res);
    setEditTime(res.time || "13:00");
    setEditDate(res.date || monthDateOptions[0]?.label || "");
    setEditNotes(res.notes || "");
    setIsEditDateMenuOpen(false);
    setIsEditTimeMenuOpen(false);
  };

  const handleSaveTiming = (e) => {
    e.preventDefault();
    if (!editingRes || !editTime.trim()) return;
    setData((prev) =>
      prev.map((r) =>
        r.id === editingRes.id
          ? {
              ...r,
              time: editTime.trim(),
              date: editDate.trim() || r.date,
              notes: editNotes.trim(),
            }
          : r
      )
    );
    setEditingRes(null);
  };

  const handleConfirmCancel = () => {
    if (!cancellingRes) return;
    if (!canCancelBefore30Mins(cancellingRes)) {
      setCancelError(
        "Reservations can only be cancelled at least 30 minutes before the scheduled time."
      );
      return;
    }
    setData((prev) =>
      prev.map((r) =>
        r.id === cancellingRes.id ? { ...r, status: "Cancelled" } : r
      )
    );
    setCancellingRes(null);
    setCancelError("");
  };

  const [monthDateOptions] = useState(buildMonthDateOptions);

  const [timeOptions] = useState(buildTimeOptions);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch =
        item.guestName.toLowerCase().includes(search.toLowerCase()) ||
        item.table.toLowerCase().includes(search.toLowerCase()) ||
        item.phone.includes(search) ||
        item.email.toLowerCase().includes(search.toLowerCase()) ||
        (item.date || "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesSection =
        sectionFilter === "All" || item.section === sectionFilter;

      const matchesDate = matchesReservationDate(
        item.date,
        dateFilter,
        monthDateOptions
      );

      const matchesTime = matchesReservationTime(item.time, timeFilter);

      return matchesSearch && matchesStatus && matchesSection && matchesDate && matchesTime;
    });
  }, [data, search, statusFilter, sectionFilter, dateFilter, timeFilter, monthDateOptions]);

  const handleUpdateStatus = (id, newStatus) => {
    setData((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Seated":
        return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900";
      case "Confirmed":
        return "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900";
      case "Pending":
        return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900";
      case "Cancelled":
        return "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900";
      default:
        return "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700";
    }
  };

  return (
    <div className="bg-white dark:bg-[#161d19] border border-gray-200/80 dark:border-[#27352d] rounded-3xl p-6 shadow-xs flex flex-col transition-colors">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100 dark:border-[#27352d]">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-[#254d38] dark:text-emerald-400" />
            <span>Reservation Master Table</span>
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Real-time tabular view of customer reservations, seating status, and table assignments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold px-3 py-1.5 bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30 rounded-xl">
            {filteredData.length} Records Found
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        {/* Search */}
        <div className="relative w-72 max-w-full">
          <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search guest, table, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#f4f5f7] dark:bg-[#1e2722] border border-transparent dark:border-[#27352d] rounded-xl pl-9 pr-4 py-2 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-300 dark:focus:border-emerald-600 transition"
          />
        </div>

        {/* Filter Pills & UI Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-50 dark:bg-[#1e2722] p-1 rounded-xl border border-gray-200 dark:border-[#27352d]">
            {["All", "Confirmed", "Seated", "Pending", "Cancelled"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* 1-Month Date Filter UI Dropdown */}
          <div ref={dateMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsDateMenuOpen((prev) => !prev);
                setIsTimeMenuOpen(false);
                setIsSectionMenuOpen(false);
              }}
              aria-label="Filter reservations by 1-month date range"
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                isDateMenuOpen || dateFilter !== "All"
                  ? "bg-[#f0f7f3] dark:bg-[#192b21] border-[#254d38]/40 dark:border-emerald-600/50 text-[#254d38] dark:text-emerald-400"
                  : "bg-white dark:bg-[#1e2722] border-gray-200 dark:border-[#27352d] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#25322b]"
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400 shrink-0" />
              <Calendar className="w-3.5 h-3.5 opacity-70 shrink-0" />
              <span>
                {dateFilter === "All"
                  ? "All Dates (30 Days)"
                  : monthDateOptions.find((o) => o.value === dateFilter)?.label || dateFilter}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  isDateMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isDateMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-2xl shadow-2xl z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3.5 py-2.5 border-b border-gray-100 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#1e2722] flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    1-Month Date Filter
                  </span>
                  {dateFilter !== "All" && (
                    <button
                      type="button"
                      onClick={() => {
                        setDateFilter("All");
                        setIsDateMenuOpen(false);
                      }}
                      className="text-[10px] font-semibold text-[#254d38] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setDateFilter("All");
                      setIsDateMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-semibold transition cursor-pointer text-left ${
                      dateFilter === "All"
                        ? "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400"
                        : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                    }`}
                  >
                    <span>All Dates (30 Days)</span>
                    {dateFilter === "All" && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>

                  {monthDateOptions.map((opt) => {
                    const isSelected = dateFilter === opt.value;
                    return (
                      <button
                        key={opt.iso}
                        type="button"
                        onClick={() => {
                          setDateFilter(opt.value);
                          setIsDateMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition cursor-pointer text-left ${
                          isSelected
                            ? "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 font-semibold"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Time Filter UI Dropdown */}
          <div ref={timeMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsTimeMenuOpen((prev) => !prev);
                setIsDateMenuOpen(false);
                setIsSectionMenuOpen(false);
              }}
              aria-label="Filter reservations by time"
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                isTimeMenuOpen || timeFilter !== "All"
                  ? "bg-[#f0f7f3] dark:bg-[#192b21] border-[#254d38]/40 dark:border-emerald-600/50 text-[#254d38] dark:text-emerald-400"
                  : "bg-white dark:bg-[#1e2722] border-gray-200 dark:border-[#27352d] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#25322b]"
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400 shrink-0" />
              <span>{timeFilter === "All" ? "All Times" : timeFilter}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  isTimeMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isTimeMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-2xl shadow-2xl z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3.5 py-2.5 border-b border-gray-100 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#1e2722] flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Time Filter (AM / PM)
                  </span>
                  {timeFilter !== "All" && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimeFilter("All");
                        setIsTimeMenuOpen(false);
                      }}
                      className="text-[10px] font-semibold text-[#254d38] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5 text-xs">
                  {[
                    { value: "All", label: "All Times" },
                    { value: "Morning", label: "Morning (Before 12 PM)" },
                    { value: "Afternoon", label: "Afternoon (12 PM – 5 PM)" },
                    { value: "Evening", label: "Evening (5 PM – 9 PM)" },
                    { value: "Night", label: "Night (9 PM & Later)" },
                  ].map((period) => {
                    const isSelected = timeFilter === period.value;
                    return (
                      <button
                        key={period.value}
                        type="button"
                        onClick={() => {
                          setTimeFilter(period.value);
                          setIsTimeMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-semibold transition cursor-pointer text-left ${
                          isSelected
                            ? "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                        }`}
                      >
                        <span>{period.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}

                  <div className="my-1 border-t border-gray-100 dark:border-[#27352d]" />
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    Exact Time Slots
                  </p>
                  {timeOptions.map((slot) => {
                    const isSelected = timeFilter === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          setTimeFilter(slot);
                          setIsTimeMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl font-medium transition cursor-pointer text-left ${
                          isSelected
                            ? "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 font-semibold"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                        }`}
                      >
                        <span>{slot}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section UI Dropdown */}
          <div ref={sectionMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsSectionMenuOpen((prev) => !prev);
                setIsDateMenuOpen(false);
                setIsTimeMenuOpen(false);
              }}
              aria-label="Filter by section"
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                isSectionMenuOpen || sectionFilter !== "All"
                  ? "bg-[#f0f7f3] dark:bg-[#192b21] border-[#254d38]/40 dark:border-emerald-600/50 text-[#254d38] dark:text-emerald-400"
                  : "bg-white dark:bg-[#1e2722] border-gray-200 dark:border-[#27352d] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#25322b]"
              }`}
            >
              <MapPin className="w-3.5 h-3.5 opacity-75 shrink-0" />
              <span>{sectionFilter === "All" ? "All Sections" : sectionFilter}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  isSectionMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isSectionMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-2xl shadow-2xl z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="p-1.5 space-y-0.5 text-xs">
                  {["All", "Main Dining", "Window Side", "Patio Terrace", "VIP Lounge"].map(
                    (sec) => {
                      const isSelected = sectionFilter === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => {
                            setSectionFilter(sec);
                            setIsSectionMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition cursor-pointer text-left ${
                            isSelected
                              ? "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 font-semibold"
                              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                          }`}
                        >
                          <span>{sec === "All" ? "All Sections" : sec}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table Data View */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-[#27352d]">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50/80 dark:bg-[#121915] border-b border-gray-200 dark:border-[#27352d] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-4">Guest Name</th>
              <th className="py-3 px-4">Table & Section</th>
              <th className="py-3 px-4">Party Size</th>
              <th className="py-3 px-4">Date & Time</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Dietary / Notes</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-[#27352d]">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400 dark:text-gray-500 text-xs">
                  No reservations matching your filter criteria.
                </td>
              </tr>
            ) : (
              filteredData.map((res) => (
                <tr
                  key={res.id}
                  className="hover:bg-[#fbfbfa] dark:hover:bg-[#1e2722] transition-colors group"
                >
                  {/* Guest Name & Contact */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0">
                        {res.guestName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-gray-900 dark:text-gray-100">{res.guestName}</span>
                          {res.isVip && (
                            <span className="text-[9px] bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold px-1.5 py-0.2 rounded-md">
                              VIP
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-gray-400 dark:text-gray-500 block">{res.phone}</span>
                      </div>
                    </div>
                  </td>

                  {/* Table & Section */}
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-gray-900 dark:text-gray-100 block">{res.table}</span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400">{res.section}</span>
                  </td>

                  {/* Party Size */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1 font-semibold text-gray-700 dark:text-gray-300">
                      <Users className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                      <span>{res.partySize} Guests</span>
                    </div>
                  </td>

                  {/* Date & Time */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1 font-semibold text-gray-900 dark:text-gray-100">
                      <Clock className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
                      <span>{res.time}</span>
                    </div>
                    <span className="text-[11px] text-gray-400 dark:text-gray-500">{res.date}</span>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusBadge(
                        res.status
                      )}`}
                    >
                      {res.status}
                    </span>
                  </td>

                  {/* Notes / Dietary */}
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="text-[11px] text-gray-700 dark:text-gray-300 truncate font-medium">
                      {res.dietary}
                    </p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate">{res.notes}</p>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {res.status !== "Seated" && res.status !== "Cancelled" ? (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(res.id, "Seated")}
                          className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg border border-emerald-200 dark:border-emerald-800 transition cursor-pointer"
                        >
                          Seat
                        </button>
                      ) : null}

                      {/* Edit Timing Pop-up Trigger */}
                      {res.status !== "Cancelled" && (
                        <button
                          type="button"
                          onClick={() => openEditModal(res)}
                          title="Edit reservation timing"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#25322b] rounded-lg border border-gray-200 dark:border-[#27352d] transition cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}

                      {/* Cancel Reservation (only allowed >= 30 mins before scheduled time) */}
                      {res.status !== "Seated" && res.status !== "Cancelled" && (() => {
                        const isCancellable = canCancelBefore30Mins(res);
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              setCancelError("");
                              setCancellingRes(res);
                            }}
                            title={
                              isCancellable
                                ? "Cancel reservation"
                                : "Cancellation only allowed 30+ mins before reservation time"
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition cursor-pointer ${
                              isCancellable
                                ? "text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 border-red-200 dark:border-red-900"
                                : "text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-[#1e2722] border-gray-200 dark:border-[#27352d] opacity-70"
                            }`}
                          >
                            <Ban className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        );
                      })()}

                      {/* Direct link to POS terminal (only shown once guests are Seated) */}
                      {res.status === "Seated" && (
                        <Link
                          href={`/cafe-demo/pos/pos?table=${encodeURIComponent(
                            res.table
                          )}&customer=${encodeURIComponent(res.guestName)}`}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-[#254d38] dark:bg-[#2b5840] hover:bg-[#1c3c2b] dark:hover:bg-[#33684c] text-white rounded-lg text-[11px] font-semibold transition shadow-2xs cursor-pointer"
                        >
                          <span>POS Order</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Reservation Timing Pop-up Modal */}
      {editingRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-md w-full shadow-2xl overflow-hidden transition-colors">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#254d38] dark:text-emerald-400" />
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Edit Reservation Timing
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingRes(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTiming} className="p-6 space-y-4 text-xs">
              <div className="bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-3.5 flex items-center justify-between">
                <div>
                  <span className="font-mono text-[11px] font-bold text-[#254d38] dark:text-emerald-400">
                    {editingRes.id}
                  </span>
                  <p className="font-bold text-sm text-gray-900 dark:text-white">
                    {editingRes.guestName}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] font-semibold text-gray-700 dark:text-gray-200">
                  {editingRes.table}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div ref={editDateMenuRef} className="relative">
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Reservation Date
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsEditDateMenuOpen((prev) => !prev)}
                    className={`w-full p-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border rounded-xl flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                      isEditDateMenuOpen
                        ? "border-[#254d38] dark:border-emerald-500 ring-1 ring-[#254d38]/30 dark:ring-emerald-500/30"
                        : "border-gray-200 dark:border-[#2c3b32]"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-gray-900 dark:text-white font-medium truncate">
                      <Calendar className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{editDate || "Select date"}</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-gray-400 shrink-0 transition-transform ${
                        isEditDateMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isEditDateMenuOpen && (
                    <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                      <div className="max-h-48 overflow-y-auto p-1.5 space-y-0.5 text-xs">
                        {monthDateOptions.map((opt) => {
                          const displayValue = opt.label;
                          const isSelected = editDate === displayValue || editDate === opt.value;
                          return (
                            <button
                              key={opt.iso}
                              type="button"
                              onClick={() => {
                                setEditDate(displayValue);
                                setIsEditDateMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-medium transition cursor-pointer text-left ${
                                isSelected
                                  ? "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 font-semibold"
                                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                              }`}
                            >
                              <span className="truncate">{opt.label}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <div className="relative" ref={editTimeMenuRef}>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Reservation Time
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditTimeMenuOpen((prev) => !prev);
                      setIsEditDateMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 p-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border rounded-xl text-xs font-medium transition cursor-pointer ${
                      isEditTimeMenuOpen
                        ? "border-[#254d38] dark:border-emerald-500 ring-2 ring-[#254d38]/15 dark:ring-emerald-500/20"
                        : "border-gray-200 dark:border-[#2c3b32] hover:border-gray-300 dark:hover:border-[#3a4d42]"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-gray-900 dark:text-white truncate">
                      <Clock className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{editTime || "Select time"}</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-gray-400 dark:text-gray-500 shrink-0 transition-transform ${
                        isEditTimeMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isEditTimeMenuOpen && (
                    <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-xl shadow-xl z-40 overflow-hidden">
                      <div className="px-3 py-2 border-b border-gray-100 dark:border-[#222d27] bg-gray-50/70 dark:bg-[#1a221e]">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                          Select Time (AM / PM)
                        </span>
                      </div>
                      <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
                        {timeOptions.map((slot) => {
                          const isSelected = editTime === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => {
                                setEditTime(slot);
                                setIsEditTimeMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition cursor-pointer ${
                                isSelected
                                  ? "bg-[#254d38]/10 dark:bg-emerald-500/15 text-[#254d38] dark:text-emerald-400 font-bold"
                                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1e2722]"
                              }`}
                            >
                              <span>{slot}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Time Slots */}
              <div>
                <span className="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
                  Quick Time Presets
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {["1:00 PM", "2:30 PM", "5:00 PM", "7:00 PM", "8:30 PM", "9:30 PM"].map(
                    (slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setEditTime(slot)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                          editTime === slot
                            ? "bg-[#254d38] dark:bg-[#27533c] text-white border-[#254d38]"
                            : "bg-gray-50 dark:bg-[#1e2722] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-[#27352d] hover:bg-gray-100 dark:hover:bg-[#25322b]"
                        }`}
                      >
                        {slot}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full p-2.5 bg-[#fbfbfa] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRes(null)}
                  className="w-1/3 py-2.5 border border-gray-200 dark:border-[#2f3f36] text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-[#1e2722] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white font-semibold rounded-xl transition shadow-xs cursor-pointer"
                >
                  Save Timing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Reservation Modal (30-minute policy) */}
      {cancellingRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Cancel Reservation {cancellingRes.id}?
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                {cancellingRes.guestName} &bull; {cancellingRes.table} at{" "}
                <strong>{cancellingRes.time}</strong> ({cancellingRes.date})
              </p>
            </div>

            {!canCancelBefore30Mins(cancellingRes) || cancelError ? (
              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 rounded-xl p-3.5 leading-relaxed">
                <strong>30-Minute Cancellation Policy:</strong>{" "}
                {cancelError ||
                  "This reservation is within 30 minutes of its scheduled time (or has already passed) and cannot be cancelled."}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-300 text-center leading-relaxed">
                This reservation is more than 30 minutes away and is eligible for cancellation.
              </p>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCancellingRes(null);
                  setCancelError("");
                }}
                className="flex-1 py-2.5 border border-gray-200 dark:border-[#2f3f36] text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-[#1e2722] cursor-pointer"
              >
                Keep Reservation
              </button>
              {canCancelBefore30Mins(cancellingRes) && (
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition cursor-pointer"
                >
                  Confirm Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
