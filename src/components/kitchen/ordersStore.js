"use client";
import { agent, state, write } from "../client";
import { getStoredAgentOrders } from "../pos/ordersStore";
const time = (d) =>
  new Date(d).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
export {
  getStoredAgentOrders,
  getStoredKitchenOrders,
  getStoredAgentProfile,
  LOGGED_IN_AGENT,
  LOGGED_IN_KITCHEN_AGENT,
  INITIAL_KITCHEN_ORDERS,
  INITIAL_AGENT_ORDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AGENT_HISTORY,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../pos/ordersStore";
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
  return (state.events || [])
    .filter(
      (e) =>
        e.actor === agent.id && ["Cooking", "Completed"].includes(e.status),
    )
    .map((e) =>
      log(
        e,
        orders.find((o) => o.orderId === e.order_id),
      ),
    );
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
    link: "/cafe-demo/kitchen/order",
  }));
export async function updateKitchenOrderStatus(id, status) {
  await write("status", { id, status });
  return getStoredAgentHistory().find((o) => o.orderId === id);
}
