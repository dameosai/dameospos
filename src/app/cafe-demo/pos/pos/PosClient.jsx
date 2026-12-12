"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { UserCheck, Clock } from "lucide-react";
import Header from "@/components/pos/Header";
import ProductGrid, { INITIAL_PRODUCTS } from "@/components/pos/ProductGrid";
import OrderDetail from "@/components/pos/OrderDetail";
import { LOGGED_IN_AGENT } from "@/components/pos/ordersStore";
import { getFreeTables } from "@/components/pos/reservationStore";

export default function PosClient() {
  const searchParams = useSearchParams();

  // Customer info matching screenshot
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    orderType: "Dine in",
    table: "",
  });

  // Read URL query params if linked from Table Reservations, otherwise default to first free table
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      const tableParam = searchParams.get("table");
      const customerParam = searchParams.get("customer");
      if (tableParam || customerParam) {
        setCustomerInfo((prev) => ({
          ...prev,
          table: tableParam || prev.table,
          name: customerParam || prev.name,
        }));
      } else {
        const free = getFreeTables();
        if (free.length > 0) {
          setCustomerInfo((prev) =>
            prev.orderType === "Dine in" &&
            !free.some((t) => t.name === prev.table)
              ? { ...prev, table: free[0].name }
              : prev,
          );
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const [cartItems, setCartItems] = useState([]);

  // Add Product to Cart handler
  const handleAddToCart = (product) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find(
        (item) => item.id === product.id && !item.hasCustomizations,
      );
      if (existing) {
        return prevItems.map((item) =>
          item.cartItemId === existing.cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      } else {
        const newItem = {
          cartItemId: `cart-${Date.now()}-${Math.random()}`,
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image,
          notes: "",
          allergies: [],
          extras: [],
          hasCustomizations: false,
        };
        return [...prevItems, newItem];
      }
    });
  };

  // Update item quantity
  const handleUpdateQuantity = (cartItemId, newQty) => {
    if (newQty <= 0) {
      setCartItems((prev) =>
        prev.filter((item) => item.cartItemId !== cartItemId),
      );
    } else {
      setCartItems((prev) =>
        prev.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: newQty } : item,
        ),
      );
    }
  };

  // Clear entire cart
  const handleClearCart = () => {
    setCartItems([]);
  };

  // Update customization options for an item
  const handleUpdateCustomization = (cartItemId, customizations) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? {
              ...item,
              ...customizations,
              hasCustomizations: true,
            }
          : item,
      ),
    );
  };

  return (
    <div className="flex flex-col h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 overflow-hidden font-sans select-none transition-colors duration-200">
      {/* Top Navigation */}
      <Header />

      {/* Main Split Layout: Catalog on Left, Order Detail Cart on Right */}
      <div className="flex flex-1 overflow-hidden">
        {/* Product Catalog */}
        <main className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-[#121815]">
          {/* Active Agent & Shift Banner */}
          <div className="px-6 py-2.5 bg-[#fbfbfa] dark:bg-[#161d19] border-b border-gray-100 dark:border-[#27352d] flex flex-wrap items-center justify-between gap-3 text-xs transition-colors">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30 font-semibold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Agent: {LOGGED_IN_AGENT.name}</span>
              </span>
              <span className="font-mono text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                {LOGGED_IN_AGENT.id} · {LOGGED_IN_AGENT.role}
              </span>
            </div>

            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <Clock className="w-3.5 h-3.5 text-[#254d38] dark:text-emerald-400" />
              <span className="font-semibold text-gray-900 dark:text-white">
                {LOGGED_IN_AGENT.shift}
              </span>
              <span className="text-gray-400 dark:text-gray-500">•</span>
              <span className="font-mono text-[11px] text-gray-500 dark:text-gray-400">
                {LOGGED_IN_AGENT.shiftTime}
              </span>
            </div>
          </div>

          <ProductGrid onAddToCart={handleAddToCart} />
        </main>

        {/* Right Sidebar - Order Detail */}
        <OrderDetail
          cartItems={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onClearCart={handleClearCart}
          onUpdateCustomization={handleUpdateCustomization}
          customerInfo={customerInfo}
          onUpdateCustomerInfo={setCustomerInfo}
          promoDiscount={0}
          taxRate={8}
        />
      </div>
    </div>
  );
}
