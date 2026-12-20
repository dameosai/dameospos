"use client";
import { agent, state, write } from "../client";
export const LOGGED_IN_AGENT = agent,
  LOGGED_IN_KITCHEN_AGENT = agent;
export const INITIAL_KITCHEN_ORDERS = [],
  INITIAL_AGENT_ORDERS = [],
  INITIAL_AGENT_HISTORY = [],
  INITIAL_NOTIFICATIONS = [];
export const getStoredAgentProfile = () => agent;
const time = (d) =>
  new Date(d).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
export function getStoredAgentOrders() {
  const latest = new Map(
    [...(state.events || [])].reverse().map((x) => [x.order_id, x.happened]),
  );
  return (state.orders || []).map((o) => {
    const stamp = latest.get(o.id) || o.created_at;
    return {
      ...o.data,
      orderId: o.id,
      receiptNumber: o.receipt,
      agentId: o.author,
      status: o.status,
      isCancelled: o.status === "Cancelled",
      orderTime: time(o.created_at),
      createdAt: o.created_at,
      updatedAt: time(stamp),
      updatedAtMs: Date.parse(stamp),
      time: time(stamp),
      date: new Date(stamp).toLocaleDateString("en-US"),
      elapsedMinutes: Math.floor(
        (Date.now() - Date.parse(o.created_at)) / 60000,
      ),
    };
  });
}
export const getStoredKitchenOrders = getStoredAgentOrders;
function log(e, o) {
  return {
    ...o,
    id: e.id,
    logId: e.id,
    previousStatus: e.status === "Cooking" ? "Pending" : "Cooking",
    newStatus: e.status,
    posAgentName: o.agentName,
    posAgentId: o.agentId,
    kitchenAgentName: e.username,
    kitchenAgentId: e.actor,
    date: new Date(e.happened).toLocaleDateString(),
    time: time(e.happened),
  };
}
export function getStoredAgentHistory() {
  const orders = getStoredAgentOrders();
  return orders.filter((o) => ["Cancelled", "Completed"].includes(o.status));
}
export const getStoredNotifications = () =>
  (state.events || []).map((e) => ({
    id: e.id,
    isRead: e.read,
    title: "Order #" + e.order_id,
    message: e.username + " · " + e.status,
    time: time(e.happened),
    type: "order_update",
    severity: "info",
    link: "/cafe-demo/pos/orders",
  }));
export const markAllNotificationsAsRead = () =>
  write("seen", {}).catch((e) => alert(e.message));
export const markNotificationAsRead = (id) =>
  write("seen", { id }).catch((e) => alert(e.message));
export const addOrderFromPos = (data) => write("orders", data);
export const cancelOrderAndGenerateHistory = (id, reason) =>
  write("status", { id, status: "Cancelled", reason });
export async function updateKitchenOrderStatus(id, status) {
  await write("status", { id, status });
  return getStoredAgentHistory().find((o) => o.orderId === id);
}
