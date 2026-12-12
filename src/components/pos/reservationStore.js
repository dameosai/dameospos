"use client";

export const TABLES_STORAGE_KEY = "DameosPOS_pos_tables";
export const RESERVATIONS_STORAGE_KEY = "DameosPOS_pos_reservations";
export const RESERVATIONS_UPDATED_EVENT = "DameosPOS_pos_reservations_updated";

import { list, save } from "../client";
export const INITIAL_TABLES = [],
  INITIAL_RESERVATIONS = [];
export const getStoredTables = () => list("tables");
export const getStoredReservations = () => list("reservations");
export function saveStoredTables(data) {
  save("tables", data);
}
export function saveStoredReservations(data) {
  save("reservations", data);
}
export function getFreeTables() {
  const tables = getStoredTables();
  const reservations = getStoredReservations();

  const busyFromReservations = new Set(
    reservations
      .filter((res) => ["Seated", "Confirmed", "Reserved"].includes(res.status))
      .map((res) => res.table),
  );

  return tables.filter(
    (table) =>
      table.status === "Available" && !busyFromReservations.has(table.name),
  );
}
