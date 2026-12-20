"use client";

import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2 } from "lucide-react";

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  orderMode,
  onUpdateQty,
  onRemove,
  onCheckout,
}) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryFee = items.length > 0 && orderMode === "delivery" ? 150 : 0;
  const total = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-2xs">
      <div className="w-full max-w-md bg-white dark:bg-[#141519] h-full flex flex-col shadow-2xl border-l border-neutral-200 dark:border-neutral-800">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#d62323]" />
            <div>
              <h2 className="text-base font-extrabold">Your Bucket</h2>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                {orderMode === "delivery" ? "Home Delivery" : "Self Pick-up"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bucket"
            className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 text-neutral-500">
              <ShoppingBag className="w-12 h-12 opacity-30" />
              <p className="text-sm font-semibold">Your bucket is empty</p>
              <p className="text-xs max-w-[220px]">
                Add crispy burgers, buckets, or value deals from the menu to get started.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#1b1c21]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-extrabold truncate">{item.name}</h3>
                  <p className="text-xs font-bold text-[#d62323] mt-0.5">
                    PKR {(item.price * item.qty).toLocaleString("en-PK")}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center gap-1.5 bg-white dark:bg-[#121316] border border-neutral-200 dark:border-neutral-700 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.qty - 1)}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.qty + 1)}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1.5 text-neutral-400 hover:text-[#d62323] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-neutral-200 dark:border-neutral-800 space-y-3 bg-neutral-50/70 dark:bg-[#101114]">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Subtotal</span>
                <span>PKR {subtotal.toLocaleString("en-PK")}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Delivery Fee</span>
                <span>{deliveryFee ? `PKR ${deliveryFee}` : "Free"}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <span>Total</span>
                <span className="text-[#d62323]">PKR {total.toLocaleString("en-PK")}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onCheckout({ subtotal, deliveryFee, total })}
              className="w-full py-3 rounded-2xl bg-[#d62323] hover:bg-[#b81b1b] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Place Order &bull; PKR {total.toLocaleString("en-PK")}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
