"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import WebNavbar from "./WebNavbar";
import WebFooter from "./WebFooter";
import CartDrawer from "./CartDrawer";

const WebContext = createContext(null);

export function useWebStore() {
  return useContext(WebContext);
}

export default function WebShell({ children }) {
  const [orderMode, setOrderMode] = useState("delivery");
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("dameos_web_cart") || "[]");
      const savedOrders = JSON.parse(localStorage.getItem("dameos_web_orders") || "[]");
      if (Array.isArray(savedCart)) setCart(savedCart);
      if (Array.isArray(savedOrders)) setOrders(savedOrders);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("dameos_web_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("dameos_web_orders", JSON.stringify(orders));
    } catch {}
  }, [orders]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    showToast(`Added ${item.name} to bucket`);
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const checkout = ({ subtotal, deliveryFee, total }) => {
    const newOrder = {
      id: `DB-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleString("en-PK"),
      mode: orderMode,
      status: "Preparing",
      items: cart,
      subtotal,
      deliveryFee,
      total,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setCartOpen(false);
    showToast(`Order ${newOrder.id} placed!`);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <WebContext.Provider
      value={{
        orderMode,
        setOrderMode,
        cart,
        orders,
        addToCart,
        updateQty,
        removeFromCart,
        openCart: () => setCartOpen(true),
      }}
    >
      <div className="min-h-screen flex flex-col bg-[#faf8f6] dark:bg-[#0e0f11] text-neutral-900 dark:text-neutral-100">
        <WebNavbar
          orderMode={orderMode}
          setOrderMode={setOrderMode}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />
        <main className="flex-1">{children}</main>
        <WebFooter />
        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          orderMode={orderMode}
          onUpdateQty={updateQty}
          onRemove={removeFromCart}
          onCheckout={checkout}
        />
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#141416] text-white text-xs font-bold shadow-xl border border-neutral-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </WebContext.Provider>
  );
}
