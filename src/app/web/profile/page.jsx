"use client";

import { useEffect, useState } from "react";
import { User, MapPin, Package, RotateCcw, Save, CheckCircle2 } from "lucide-react";
import { useWebStore } from "@/components/web/WebShell";

export default function WebProfilePage() {
  const { orders, addToCart, openCart } = useWebStore();
  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("dameos_web_profile") || "null");
      if (raw && typeof raw === "object") setProfile((p) => ({ ...p, ...raw }));
    } catch {}
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem("dameos_web_profile", JSON.stringify(profile));
    } catch {}
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReorder = (order) => {
    for (const item of order.items || []) {
      addToCart(item);
    }
    openCart();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Profile Details */}
      <section className="lg:col-span-1 bg-white dark:bg-[#17181c] border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 space-y-5 h-fit">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#d62323]/10 text-[#d62323] flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold">My Profile</h1>
            <p className="text-xs text-neutral-500">Manage delivery details</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <label className="block space-y-1">
            <span className="font-bold">Full Name</span>
            <input
              type="text"
              placeholder="Enter your name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#101114]"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-bold">Phone Number</span>
            <input
              type="tel"
              placeholder="+92 300 1234567"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#101114]"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-bold">Email</span>
            <input
              type="email"
              placeholder="you@example.com"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#101114]"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-bold flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#d62323]" />
              Delivery Address
            </span>
            <textarea
              rows={3}
              placeholder="House / Street / Block / City"
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#101114] resize-none"
            />
          </label>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#d62323] hover:bg-[#b81b1b] text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
          {saved && (
            <p className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Profile saved!
            </p>
          )}
        </form>
      </section>

      {/* Order History */}
      <section className="lg:col-span-2 bg-white dark:bg-[#17181c] border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#d62323]/10 text-[#d62323] flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold">Order History</h2>
            <p className="text-xs text-neutral-500">Your recent DameosBites orders</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="py-12 text-center text-sm text-neutral-500">
            No orders placed yet. Add items from the menu to place your first order.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#1b1c21] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold">{order.id}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-bold">
                      {order.status}
                    </span>
                    <span className="text-[10px] uppercase text-neutral-500 font-bold">
                      {order.mode}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">{order.date}</p>
                  <p className="text-xs font-medium">
                    {(order.items || []).map((i) => `${i.qty}x ${i.name}`).join(", ")}
                  </p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  <span className="text-base font-extrabold text-[#d62323]">
                    PKR {Number(order.total || 0).toLocaleString("en-PK")}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#d62323] text-[#d62323] hover:bg-[#d62323] hover:text-white text-xs font-bold transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reorder
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
