"use client";

// The currently authenticated POS Agent (fixed session - no dropdown)
export const LOGGED_IN_AGENT = {
  id: "AGT-009",
  name: "Angelina Jolie",
  role: "Terminal 01 Lead",
  shift: "Morning Shift",
  shiftTime: "08:00 AM – 04:00 PM",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80",
};

// Initial active orders specifically created by this logged-in POS agent
export const INITIAL_AGENT_ORDERS = [
  {
    orderId: "A7K92M",
    receiptNumber: "141126482910",
    reservationId: "RES-101",
    tableNumber: "Table 06",
    customerName: "Angelina Jolie",
    agentId: "AGT-009",
    agentName: "Angelina Jolie",
    status: "Cooking", // pending, cooking, delivered, cancelled
    orderTime: "11:52 AM",
    elapsedMinutes: 8,
    items: [
      { name: "Nova Signature Wrap", qty: 1, notes: "Extra garlic sauce" },
      { name: "Zinger Burger", qty: 1, notes: "No mayo" },
      { name: "Masala Fries", qty: 1, notes: "" },
      { name: "Oreo Shake", qty: 1, notes: "Chilled" },
    ],
    total: 1678,
  },
  {
    orderId: "B4M81Q",
    receiptNumber: "141126319402",
    reservationId: null,
    tableNumber: "Table 03",
    customerName: "Emma Stone",
    agentId: "AGT-009",
    agentName: "Angelina Jolie",
    status: "Pending",
    orderTime: "11:58 AM",
    elapsedMinutes: 3,
    items: [
      { name: "Couple Deal", qty: 1, notes: "Small Pizza + Macaroni Pasta" },
      { name: "Mint Margarita", qty: 2, notes: "" },
    ],
    total: 1499,
  },
  {
    orderId: "C9R35X",
    receiptNumber: "141126775201",
    reservationId: "RES-103",
    tableNumber: "VIP Booth",
    customerName: "Brad Pitt",
    agentId: "AGT-009",
    agentName: "Angelina Jolie",
    status: "Cooking",
    orderTime: "11:40 AM",
    elapsedMinutes: 20,
    items: [
      { name: "Fahhhhhh Deal", qty: 1, notes: "Extra spicy wings" },
      { name: "Kashmiri Tea", qty: 2, notes: "" },
    ],
    total: 3399,
  },
  {
    orderId: "D2P64N",
    receiptNumber: "141126551890",
    reservationId: "RES-104",
    tableNumber: "Table 01",
    customerName: "Jennifer Aniston",
    agentId: "AGT-009",
    agentName: "Angelina Jolie",
    status: "Delivered",
    orderTime: "11:15 AM",
    elapsedMinutes: 45,
    items: [
      { name: "Club Sandwich", qty: 1, notes: "" },
      { name: "Cold Coffee", qty: 1, notes: "Less ice" },
    ],
    total: 849,
  },
];

// Initial history orders for this logged in POS agent
export const INITIAL_AGENT_HISTORY = [
  {
    orderId: "F8K21P",
    tableNumber: "Table 06",
    agentName: "Angelina Jolie",
    agentId: "AGT-009",
    date: "Nov 12, 2026",
    time: "11:45 AM",
    items: [
      { name: "Nova Signature Wrap", qty: 1, price: 649 },
      { name: "Zinger Burger", qty: 1, price: 400 },
      { name: "Masala Fries", qty: 1, price: 329 },
      { name: "Oreo Shake", qty: 1, price: 300 },
    ],
    subtotal: 1678,
    tax: 134,
    discount: 252,
    total: 1560,
    paymentMethod: "Credit Card (Visa •••• 4242)",
    status: "Completed & Archived",
    isCancelled: false,
  },
  {
    orderId: "G3N74W",
    tableNumber: "Table 04",
    agentName: "Angelina Jolie",
    agentId: "AGT-009",
    date: "Nov 12, 2026",
    time: "10:20 AM",
    items: [
      { name: "Student Deal", qty: 1, price: 1199 },
      { name: "Mint Margarita", qty: 2, price: 200 },
    ],
    subtotal: 1599,
    tax: 128,
    discount: 0,
    total: 1727,
    paymentMethod: "Mastercard •••• 8812",
    status: "Completed & Archived",
    isCancelled: false,
  },
  {
    orderId: "H6T19Z",
    tableNumber: "Table 05",
    agentName: "Angelina Jolie",
    agentId: "AGT-009",
    date: "Nov 11, 2026",
    time: "06:10 PM",
    items: [
      { name: "Tikka Pizza (S)", qty: 2, price: 549 },
      { name: "Pizza Fries", qty: 1, price: 599 },
    ],
    subtotal: 1697,
    tax: 136,
    discount: 0,
    total: 1833,
    paymentMethod: "Cash",
    status: "Completed & Archived",
    isCancelled: false,
  },
];

// Initial Live Notifications for Order Status, Order Creation, Order Cancellation, and Table Reservation
export const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    type: "status_update", // live order status
    title: "Order #ORD-9045 is Cooking",
    message: "Kitchen started preparing meal for Table 06 (Angelina Jolie)",
    time: "8 mins ago",
    link: "/cafe-demo/pos/orders",
    isRead: false,
    severity: "info",
  },
  {
    id: "notif-2",
    type: "order_created", // order creation
    title: "New Order #ORD-9048 Placed",
    message: "Table 03 created with 2 items (Rs. 1,499) awaiting kitchen prep",
    time: "12 mins ago",
    link: "/cafe-demo/pos/orders",
    isRead: false,
    severity: "success",
  },
  {
    id: "notif-3",
    type: "reservation", // reservation
    title: "Table 04 Reserved",
    message: "Sophia Lauren booked Table 04 for 12:30 PM (5 guests)",
    time: "24 mins ago",
    link: "/cafe-demo/pos/reservation",
    isRead: false,
    severity: "warning",
  },
  {
    id: "notif-4",
    type: "status_update", // live order status
    title: "Order #ORD-9042 Delivered",
    message: "Meal successfully served to Table 01 (Jennifer Aniston)",
    time: "45 mins ago",
    link: "/cafe-demo/pos/orders",
    isRead: true,
    severity: "success",
  },
  {
    id: "notif-5",
    type: "order_cancelled", // order cancellation
    title: "Order #ORD-9039 Cancelled",
    message: "Table 02 order cancelled by agent (Customer changed mind). Audit record logged.",
    time: "1 hour ago",
    link: "/cafe-demo/pos/history",
    isRead: true,
    severity: "danger",
  },
  {
    id: "notif-6",
    type: "reservation", // reservation
    title: "VIP Lounge Booked",
    message: "Alexander Hamilton confirmed reservation for 2:00 PM (6 guests)",
    time: "2 hours ago",
    link: "/cafe-demo/pos/reservation",
    isRead: true,
    severity: "warning",
  },
  {
    id: "notif-7",
    type: "order_created",
    title: "New Order #ORD-9049 Placed",
    message: "VIP Booth order for 3 items (Rs. 3,399) placed by Angelina Jolie",
    time: "3 hours ago",
    link: "/cafe-demo/pos/orders",
    isRead: true,
    severity: "success",
  },
  {
    id: "notif-8",
    type: "status_update",
    title: "Order #ORD-9041 Settled",
    message: "Table 06 bill settled and archived into permanent audit history",
    time: "3.5 hours ago",
    link: "/cafe-demo/pos/history",
    isRead: true,
    severity: "info",
  },
  {
    id: "notif-9",
    type: "order_cancelled",
    title: "Order #ORD-9035 Cancelled",
    message: "Table 05 voided due to duplicate POS order entry by cashier",
    time: "4 hours ago",
    link: "/cafe-demo/pos/history",
    isRead: true,
    severity: "danger",
  },
  {
    id: "notif-10",
    type: "reservation",
    title: "Table 01 Reserved",
    message: "Marcus Aurelius confirmed quiet corner seating for 6:00 PM",
    time: "5 hours ago",
    link: "/cafe-demo/pos/reservation",
    isRead: true,
    severity: "warning",
  },
];

const STORAGE_ORDERS_KEY = "DameosPOS_pos_agent_orders";
const STORAGE_HISTORY_KEY = "DameosPOS_pos_agent_history";
const STORAGE_NOTIF_KEY = "DameosPOS_pos_notifications";

// Helpers to load / save orders (auto-migrates old ORD-* cached entries to 6-char Order ID + Receipt no.)
export function getStoredAgentOrders() {
  if (typeof window === "undefined") return INITIAL_AGENT_ORDERS;
  try {
    const data = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(INITIAL_AGENT_ORDERS));
      return INITIAL_AGENT_ORDERS;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(INITIAL_AGENT_ORDERS));
      return INITIAL_AGENT_ORDERS;
    }

    const hasLegacySeed = parsed.some(
      (o) => typeof o?.orderId === "string" && o.orderId.startsWith("ORD-")
    );
    const hasMissingReceipt = parsed.some((o) => !o?.receiptNumber);

    if (hasLegacySeed || hasMissingReceipt) {
      // Keep any newly created POS orders (non-ORD-) and merge with updated INITIAL_AGENT_ORDERS
      const customPosOrders = parsed
        .filter((o) => typeof o?.orderId === "string" && !o.orderId.startsWith("ORD-"))
        .map((o, idx) => ({
          ...o,
          receiptNumber:
            o.receiptNumber || `141126${String(100000 + idx).slice(-6)}`,
        }));

      const migrated =
        customPosOrders.length > 0
          ? [
              ...customPosOrders,
              ...INITIAL_AGENT_ORDERS.filter(
                (seed) => !customPosOrders.some((c) => c.orderId === seed.orderId)
              ),
            ]
          : INITIAL_AGENT_ORDERS;

      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(migrated));
      return migrated;
    }

    return parsed;
  } catch {
    return INITIAL_AGENT_ORDERS;
  }
}

// Helpers to load / save history (auto-migrates old ORD-* cached entries to 6-char Order ID)
export function getStoredAgentHistory() {
  if (typeof window === "undefined") return INITIAL_AGENT_HISTORY;
  try {
    const data = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(INITIAL_AGENT_HISTORY));
      return INITIAL_AGENT_HISTORY;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(INITIAL_AGENT_HISTORY));
      return INITIAL_AGENT_HISTORY;
    }

    const hasLegacySeed = parsed.some(
      (o) => typeof o?.orderId === "string" && o.orderId.startsWith("ORD-")
    );

    if (hasLegacySeed) {
      const legacyMap = {
        "ORD-9041": "F8K21P",
        "ORD-9038": "G3N74W",
        "ORD-9034": "H6T19Z",
      };
      const migrated = parsed.map((o, idx) => {
        if (typeof o?.orderId === "string" && o.orderId.startsWith("ORD-")) {
          return {
            ...o,
            orderId:
              legacyMap[o.orderId] ||
              `K${String(10000 + idx).slice(-5)}`,
          };
        }
        return o;
      });
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(migrated));
      return migrated;
    }

    return parsed;
  } catch {
    return INITIAL_AGENT_HISTORY;
  }
}

// Helpers to load / save notifications
export function getStoredNotifications() {
  if (typeof window === "undefined") return INITIAL_NOTIFICATIONS;
  try {
    const data = localStorage.getItem(STORAGE_NOTIF_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

export function markAllNotificationsAsRead() {
  if (typeof window === "undefined") return;
  const notifs = getStoredNotifications();
  const updated = notifs.map((n) => ({ ...n, isRead: true }));
  localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("DameosPOS_pos_data_updated"));
}

export function markNotificationAsRead(id) {
  if (typeof window === "undefined") return;
  const notifs = getStoredNotifications();
  const updated = notifs.map((n) => (n.id === id ? { ...n, isRead: true } : n));
  localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("DameosPOS_pos_data_updated"));
}

/**
 * Cancel an active order:
 * 1. Updates order status to "Cancelled" in active orders list.
 * 2. Automatically generates an immutable audit history record for this cancelled order.
 * 3. Automatically generates an Order Cancellation notification.
 */
export function cancelOrderAndGenerateHistory(orderId, reason = "Cancelled by POS Agent") {
  if (typeof window === "undefined") return;

  const nowTs = Date.now();
  const now = new Date(nowTs);
  const formattedDate = "Today, " + now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const formattedTime = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

  const currentOrders = getStoredAgentOrders();
  let targetOrder = currentOrders.find((o) => o.orderId === orderId);

  // 1. Update status in active POS orders and move to front
  if (targetOrder) {
    const cancelledPosOrder = {
      ...targetOrder,
      status: "Cancelled",
      cancelReason: reason,
      updatedAt: formattedTime,
      updatedAtMs: nowTs,
    };
    const updatedOrders = [
      cancelledPosOrder,
      ...currentOrders.filter((o) => o.orderId !== orderId),
    ];
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updatedOrders));
  }

  // Sync Cancelled status & timestamp to kitchen orders store
  try {
    const KITCHEN_ORDERS_KEY = "DameosPOS_kitchen_orders";
    const rawKitchen = localStorage.getItem(KITCHEN_ORDERS_KEY);
    if (rawKitchen) {
      const kitchenOrders = JSON.parse(rawKitchen);
      if (Array.isArray(kitchenOrders)) {
        const kitchenTarget = kitchenOrders.find((o) => o.orderId === orderId);
        if (kitchenTarget) {
          if (!targetOrder) {
            targetOrder = kitchenTarget;
          }
          const cancelledKitchenOrder = {
            ...kitchenTarget,
            status: "Cancelled",
            cancelReason: reason,
            updatedAt: formattedTime,
            updatedAtMs: nowTs,
          };
          const syncedKitchen = [
            cancelledKitchenOrder,
            ...kitchenOrders.filter((o) => o.orderId !== orderId),
          ];
          localStorage.setItem(KITCHEN_ORDERS_KEY, JSON.stringify(syncedKitchen));
        }
      }
    }
  } catch {
    // ignore kitchen sync error
  }

  // 2. Generate history record if found
  if (targetOrder) {
    const currentHistory = getStoredAgentHistory();
    const existingIndex = currentHistory.findIndex((h) => h.orderId === orderId);

    const newHistoryEntry = {
      orderId: targetOrder.orderId,
      tableNumber: targetOrder.tableNumber,
      agentName: LOGGED_IN_AGENT.name,
      agentId: LOGGED_IN_AGENT.id,
      date: formattedDate,
      time: formattedTime,
      items: targetOrder.items.map((i) => ({
        name: i.name,
        qty: i.qty,
        price: 0,
      })),
      subtotal: targetOrder.total,
      tax: 0,
      discount: 0,
      total: targetOrder.total,
      paymentMethod: `Voided / Cancelled (${reason})`,
      status: `Cancelled (${reason})`,
      isCancelled: true,
      cancelReason: reason,
    };

    let updatedHistory;
    if (existingIndex >= 0) {
      updatedHistory = [...currentHistory];
      updatedHistory[existingIndex] = newHistoryEntry;
    } else {
      updatedHistory = [newHistoryEntry, ...currentHistory];
    }

    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(updatedHistory));

    // 3. Automatically add a live notification for order cancellation
    const currentNotifs = getStoredNotifications();
    const newCancellationNotif = {
      id: "notif-cancel-" + Date.now(),
      type: "order_cancelled",
      title: `Order #${targetOrder.orderId} Cancelled`,
      message: `${targetOrder.tableNumber} cancelled (${reason}). Audit record saved.`,
      time: "Just now",
      link: "/cafe-demo/pos/history",
      isRead: false,
      severity: "danger",
    };
    localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify([newCancellationNotif, ...currentNotifs]));
    
    // Dispatch custom event for real-time tab synchronization
    window.dispatchEvent(new Event("DameosPOS_pos_data_updated"));
  }
}

export function addOrderFromPos({
  orderId,
  receiptNumber,
  customerInfo,
  cartItems,
  total,
}) {
  if (typeof window === "undefined") return;

  const nowTs = Date.now();
  const now = new Date(nowTs);
  const orderTime = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const tableLabel =
    customerInfo?.orderType === "Dine in" && customerInfo?.table
      ? customerInfo.table
      : customerInfo?.orderType || "Takeaway";

  const newOrder = {
    orderId,
    receiptNumber,
    tableNumber: tableLabel,
    customerName: customerInfo?.name || "Walk-in Guest",
    agentId: LOGGED_IN_AGENT.id,
    agentName: LOGGED_IN_AGENT.name,
    status: "Pending",
    orderTime,
    updatedAt: orderTime,
    updatedAtMs: nowTs,
    elapsedMinutes: 0,
    items: (cartItems || []).map((item) => ({
      name: item.name,
      qty: item.quantity,
      notes: item.notes || "",
    })),
    total: Math.round(Number(total || 0)),
  };

  const currentOrders = getStoredAgentOrders();
  localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify([newOrder, ...currentOrders]));

  const currentNotifs = getStoredNotifications();
  const newNotif = {
    id: "notif-order-" + Date.now(),
    type: "order_created",
    title: `New Order #${orderId} Placed`,
    message: `${tableLabel} created with ${newOrder.items.length} items (Rs. ${newOrder.total.toLocaleString()})`,
    time: "Just now",
    link: "/cafe-demo/pos/orders",
    isRead: false,
    severity: "success",
  };
  localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify([newNotif, ...currentNotifs]));

  // Also notify Kitchen notifications feed for New Order Creation & Order Receiving
  try {
    const KITCHEN_NOTIF_KEY = "DameosPOS_kitchen_notifications";
    const rawKitchenNotifs = localStorage.getItem(KITCHEN_NOTIF_KEY);
    const parsedKitchenNotifs = rawKitchenNotifs ? JSON.parse(rawKitchenNotifs) : [];
    const currentKitchenNotifs = Array.isArray(parsedKitchenNotifs) ? parsedKitchenNotifs : [];
    const ts = Date.now();
    const kitchenReceivedNotif = {
      id: `notif-kitchen-received-${orderId}-${ts}`,
      type: "order_received",
      orderId,
      title: `Order #${orderId} Received in Kitchen`,
      message: `Received ${tableLabel} order (${newOrder.items.length} items) from ${LOGGED_IN_AGENT.name} (${LOGGED_IN_AGENT.id}) into KDS queue.`,
      time: "Just now",
      link: "/cafe-demo/kitchen/order",
      isRead: false,
      severity: "info",
    };
    const kitchenCreatedNotif = {
      id: `notif-kitchen-created-${orderId}-${ts}`,
      type: "order_created",
      orderId,
      title: `New Order #${orderId} Created`,
      message: `POS Agent ${LOGGED_IN_AGENT.name} (${LOGGED_IN_AGENT.id}) created Order #${orderId} for ${tableLabel} (Rs. ${newOrder.total.toLocaleString()}).`,
      time: "Just now",
      link: "/cafe-demo/kitchen/order",
      isRead: false,
      severity: "success",
    };
    localStorage.setItem(
      KITCHEN_NOTIF_KEY,
      JSON.stringify([kitchenReceivedNotif, kitchenCreatedNotif, ...currentKitchenNotifs])
    );
  } catch {
    // ignore kitchen notification sync error
  }

  window.dispatchEvent(new Event("DameosPOS_pos_data_updated"));
}

const STORAGE_PROFILE_KEY = "DameosPOS_pos_agent_profile";

export function getStoredAgentProfile() {
  const fallback = {
    firstName: LOGGED_IN_AGENT.name.split(" ")[0] || "Angelina",
    lastName: LOGGED_IN_AGENT.name.split(" ").slice(1).join(" ") || "Jolie",
    name: LOGGED_IN_AGENT.name,
    username: "angelina.jolie",
    avatar: LOGGED_IN_AGENT.avatar,
  };
  if (typeof window === "undefined") return fallback;
  try {
    const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    const firstName = parsed?.firstName || fallback.firstName;
    const lastName = parsed?.lastName || fallback.lastName;
    return {
      ...fallback,
      ...parsed,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`.trim() || fallback.name,
      username: parsed?.username || fallback.username,
      avatar: parsed?.avatar || fallback.avatar,
    };
  } catch {
    return fallback;
  }
}
