"use client";

import { LOGGED_IN_AGENT } from "./ordersStore";

export default function KitchenReceipt({
  receiptRef,
  receiptNumber,
  orderId,
  customerInfo,
  cartItems = [],
  timestamp,
}) {
  const now = timestamp ? new Date(timestamp) : new Date();
  const formattedDate = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const totalUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div ref={receiptRef} data-receipt="kitchen" className="bg-white text-neutral-900 font-mono text-[11px] leading-snug p-5 sm:p-6 rounded-2xl border border-neutral-200 shadow-inner max-w-90 w-full mx-auto select-text print:shadow-none print:border-none print:p-2">
      {/* Kitchen Ticket Header */}
      <div className="text-center space-y-1 pb-2.5">
        <div className="inline-block bg-neutral-900 text-white text-[10px] font-bold px-3 py-1 tracking-widest uppercase mb-1">
          KITCHEN ORDER TICKET
        </div>
        <h3 className="text-sm font-bold tracking-wide text-neutral-900">
          DameosPOS Kitchen Prep
        </h3>
        <p className="text-[10px] text-neutral-600">
          {customerInfo?.orderType || "Dine in"} &bull; {customerInfo?.table || "Takeaway"}
        </p>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2" />

      {/* Order & Receipt Metadata */}
      <div className="space-y-1 text-[10px] py-1">
        <div className="flex justify-between gap-2">
          <span className="text-neutral-500">Order No / ID :</span>
          <span className="font-extrabold text-neutral-900 tracking-wider">{orderId}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-neutral-500">Receipt No :</span>
          <span className="font-bold text-neutral-900">{receiptNumber}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-neutral-500">Table No :</span>
          <span className="font-bold text-neutral-900">
            {customerInfo?.table || "Takeaway"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 pt-0.5">
          <div className="flex justify-between gap-1">
            <span className="text-neutral-500">Date :</span>
            <span className="font-semibold text-neutral-900">{formattedDate}</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="text-neutral-500">Time :</span>
            <span className="font-semibold text-neutral-900">{formattedTime}</span>
          </div>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-neutral-500">Agent :</span>
          <span className="font-semibold text-neutral-900">
            {LOGGED_IN_AGENT.name} ({LOGGED_IN_AGENT.id})
          </span>
        </div>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2" />

      {/* Kitchen Items Header (NO PRICES) */}
      <div data-receipt-row="" className="grid grid-cols-[28px_1fr_40px] gap-1.5 text-[10px] font-bold text-neutral-800 py-1">
        <span>Sl no.</span>
        <span>PRODUCT NAME</span>
        <span className="text-right">QTY</span>
      </div>

      <div className="border-t border-dashed border-neutral-300 my-1.5" />

      {/* Kitchen Items List (Product Name + Quantity + Prep Notes, NO PRICES) */}
      <div className="space-y-2.5 py-1">
        {cartItems.map((item, idx) => (
          <div key={item.cartItemId || `${item.id}-${idx}`} className="space-y-0.5">
            <div data-receipt-row="" className="grid grid-cols-[28px_1fr_40px] gap-1.5 items-start text-[11px]">
              <span className="text-neutral-700">{idx + 1}</span>
              <span className="font-bold text-neutral-900 leading-tight">{item.name}</span>
              <span className="text-right font-extrabold text-neutral-900">
                x{item.quantity}
              </span>
            </div>

            {item.allergies && item.allergies.length > 0 && (
              <p className="pl-8.5 text-[9.5px] font-bold text-neutral-900 uppercase">
                ! ALLERGY: {item.allergies.join(", ")}
              </p>
            )}

            {item.extras && item.extras.length > 0 && (
              <p className="pl-8.5 text-[9.5px] text-neutral-700">
                + Extras: {item.extras.map((ex) => ex.name).join(", ")}
              </p>
            )}

            {item.notes && (
              <p className="pl-8.5 text-[9.5px] text-neutral-600 italic">
                Note: {item.notes}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Total Items Summary */}
      <div className="flex justify-between text-[11px] font-bold text-neutral-900 py-0.5">
        <span>TOTAL ITEMS TO PREP</span>
        <span>{totalUnits}</span>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Kitchen Copy Footer */}
      <div className="text-center space-y-1 pt-0.5">
        <p className="text-[10px] font-semibold tracking-widest text-neutral-700">
          ******KITCHEN COPY******
        </p>
        <p className="text-[9.5px] text-neutral-500">
          Order #{orderId} &bull; {formattedTime}
        </p>
      </div>
    </div>
  );
}
