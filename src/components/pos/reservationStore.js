"use client";

export const TABLES_STORAGE_KEY = "DameosPOS_pos_tables";
export const RESERVATIONS_STORAGE_KEY = "DameosPOS_pos_reservations";
export const RESERVATIONS_UPDATED_EVENT = "DameosPOS_pos_reservations_updated";

export const INITIAL_TABLES = [
  { id: "T1", name: "Table 01", capacity: 2, status: "Available", section: "Main Dining" },
  { id: "T2", name: "Table 02", capacity: 4, status: "Occupied", section: "Main Dining", currentGuest: "David Miller" },
  { id: "T3", name: "Table 03", capacity: 4, status: "Available", section: "Main Dining" },
  { id: "T4", name: "Table 04", capacity: 6, status: "Reserved", section: "Main Dining", reservedFor: "Sophia Lauren - 12:30 PM" },
  { id: "T5", name: "Table 05", capacity: 2, status: "Available", section: "Window Side" },
  { id: "T6", name: "Table 06", capacity: 4, status: "Occupied", section: "Window Side", currentGuest: "Angelina Jolie" },
  { id: "T7", name: "Table 07", capacity: 8, status: "Available", section: "Patio Terrace" },
  { id: "T8", name: "Table 08", capacity: 4, status: "Available", section: "Patio Terrace" },
  { id: "T9", name: "VIP Booth", capacity: 6, status: "Reserved", section: "VIP Lounge", reservedFor: "Alexander Hamilton - 2:00 PM" },
];

export const INITIAL_RESERVATIONS = [
  {
    id: "RES-101",
    guestName: "Angelina Jolie",
    phone: "+1 (555) 234-5678",
    email: "angelina@example.com",
    partySize: 3,
    table: "Table 06",
    time: "11:30 AM",
    date: "Today",
    status: "Seated",
    notes: "Window seating preferred, extra water",
  },
  {
    id: "RES-102",
    guestName: "Sophia Lauren",
    phone: "+1 (555) 876-5432",
    email: "sophia@example.com",
    partySize: 5,
    table: "Table 04",
    time: "12:30 PM",
    date: "Today",
    status: "Confirmed",
    notes: "Birthday celebration, bring candle with dessert",
  },
  {
    id: "RES-103",
    guestName: "Alexander Hamilton",
    phone: "+1 (555) 987-1234",
    email: "alexander@example.com",
    partySize: 6,
    table: "VIP Booth",
    time: "2:00 PM",
    date: "Today",
    status: "Confirmed",
    notes: "Corporate lunch, confidential meeting",
  },
  {
    id: "RES-104",
    guestName: "Marcus Aurelius",
    phone: "+1 (555) 456-7890",
    email: "marcus@example.com",
    partySize: 2,
    table: "Table 01",
    time: "6:00 PM",
    date: "Today",
    status: "Confirmed",
    notes: "Quiet corner",
  },
];

export function getStoredTables() {
  if (typeof window === "undefined") return INITIAL_TABLES;
  try {
    const raw = localStorage.getItem(TABLES_STORAGE_KEY);
    if (!raw) return INITIAL_TABLES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TABLES;
  } catch {
    return INITIAL_TABLES;
  }
}

export function saveStoredTables(tables) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TABLES_STORAGE_KEY, JSON.stringify(tables));
  window.dispatchEvent(new Event(RESERVATIONS_UPDATED_EVENT));
}

export function getStoredReservations() {
  if (typeof window === "undefined") return INITIAL_RESERVATIONS;
  try {
    const raw = localStorage.getItem(RESERVATIONS_STORAGE_KEY);
    if (!raw) return INITIAL_RESERVATIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_RESERVATIONS;
  } catch {
    return INITIAL_RESERVATIONS;
  }
}

export function saveStoredReservations(reservations) {
  if (typeof window === "undefined") return;
  localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservations));
  window.dispatchEvent(new Event(RESERVATIONS_UPDATED_EVENT));
}

/**
 * Reads both tables and active reservations to return only tables that are currently free.
 */
export function getFreeTables() {
  const tables = getStoredTables();
  const reservations = getStoredReservations();

  const busyFromReservations = new Set(
    reservations
      .filter((res) => ["Seated", "Confirmed", "Reserved"].includes(res.status))
      .map((res) => res.table)
  );

  return tables.filter(
    (table) => table.status === "Available" && !busyFromReservations.has(table.name)
  );
}
