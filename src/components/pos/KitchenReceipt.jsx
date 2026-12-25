"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { loadPrinterSettings } from "@/components/printer/core/settings.mjs";
import { LOGGED_IN_AGENT } from "./ordersStore";

export default function KitchenReceipt({
  receiptRef,
  receiptNumber,
  orderId,
  customerInfo,
  cartItems = [],
  timestamp,
  terminal,
}) {
  const pathname = usePathname() || "";
  const activeTerminal = terminal || (pathname.startsWith("/kitchen") ? "Kitchen" : "POS");
  const [paperWidthMm, setPaperWidthMm] = useState(58);

  useEffect(() => {
    const sync = () => {
      setPaperWidthMm(loadPrinterSettings(activeTerminal).paperWidthMm === 80 ? 80 : 58);
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("dameospos:printer-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("dameospos:printer-updated", sync);
    };
  }, [activeTerminal]);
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
  const isWide = paperWidthMm === 80;

  return (
    <div
      ref={receiptRef}
      data-receipt="kitchen"
      data-paper={paperWidthMm}
      className={`bg-white text-neutral-900 font-mono leading-snug rounded-2xl border border-neutral-200 shadow-inner w-full mx-auto select-text ${
        isWide
          ? "max-w-[340px] p-4 text-[12px]"
          : "max-w-[260px] p-3 text-[10.5px]"
      }`}
    >
      {/* Kitchen Ticket Header */}
      <div className="text-center space-y-1 pb-2">
        <div className="inline-block bg-neutral-900 text-white text-[10px] font-bold px-2.5 py-1 tracking-widest uppercase mb-1">
          KITCHEN ORDER TICKET
        </div>
        <h3 className="text-[13px] font-bold tracking-wide text-neutral-900">
          DameosPOS Kitchen Prep
        </h3>
        <p className="text-[10px] text-neutral-600">
          {customerInfo?.orderType || "Dine in"} &bull; {customerInfo?.table || "Takeaway"}
        </p>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-1.5" />

      {/* Order & Receipt Metadata */}
      <div
        className={`space-y-0.5 py-0.5 leading-tight ${
          isWide ? "text-[10.5px]" : "text-[9.5px]"
        }`}
      >
        {[
          { label: "Order ID", value: orderId, cls: "font-extrabold tracking-wide whitespace-nowrap" },
          { label: "Receipt", value: receiptNumber, cls: "font-bold whitespace-nowrap" },
          { label: "Table", value: customerInfo?.table || "Takeaway", cls: "font-bold" },
          { label: "Date", value: `${formattedDate} ${formattedTime}`, cls: "font-semibold whitespace-nowrap" },
          { label: "Agent", value: `${LOGGED_IN_AGENT.name} (${LOGGED_IN_AGENT.id})`, cls: "font-semibold break-words" },
        ].map(({ label, value, cls }) => (
          <div
            key={label}
            className={`grid items-baseline ${
              isWide
                ? "grid-cols-[62px_minmax(0,1fr)] gap-x-2"
                : "grid-cols-[54px_minmax(0,1fr)] gap-x-1.5"
            }`}
          >
            <span className="text-neutral-500 whitespace-nowrap">{label}:</span>
            <span className={`text-neutral-900 text-right min-w-0 ${cls}`}>{value}</span>
          </div>
        ))}
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-1.5" />

      {/* Kitchen Items Header (NO PRICES) */}
      <div
        data-receipt-row=""
        className={`grid font-bold text-neutral-800 py-1 ${
          isWide
            ? "grid-cols-[20px_1fr_34px] gap-1.5 text-[10px]"
            : "grid-cols-[18px_minmax(0,1fr)_28px] gap-1 text-[9.5px]"
        }`}
      >
        <span>#</span>
        <span>ITEM</span>
        <span className="text-right">QTY</span>
      </div>

      <div className="border-t border-dashed border-neutral-300 my-1" />

      {/* Kitchen Items List (Product Name + Quantity + Prep Notes, NO PRICES) */}
      <div className="space-y-2 py-1">
        {cartItems.map((item, idx) => (
          <div key={item.cartItemId || `${item.id}-${idx}`} className="space-y-0.5">
            <div
              data-receipt-row=""
              className={`grid items-start ${
                isWide
                  ? "grid-cols-[20px_1fr_34px] gap-1.5 text-[11px]"
                  : "grid-cols-[18px_minmax(0,1fr)_28px] gap-1 text-[10.5px]"
              }`}
            >
              <span className="text-neutral-700">{idx + 1}.</span>
              <span className="font-bold text-neutral-900 leading-tight break-words">{item.name}</span>
              <span className="text-right font-extrabold text-neutral-900">
                x{item.quantity}
              </span>
            </div>

            {item.allergies && item.allergies.length > 0 && (
              <p className={`${isWide ? "pl-[26px]" : "pl-[22px]"} text-[9.5px] font-bold text-neutral-900 uppercase leading-tight`}>
                ! ALLERGY: {item.allergies.join(", ")}
              </p>
            )}

            {item.extras && item.extras.length > 0 && (
              <p className={`${isWide ? "pl-[26px]" : "pl-[22px]"} text-[9.5px] text-neutral-700 leading-tight`}>
                + Extras: {item.extras.map((ex) => ex.name).join(", ")}
              </p>
            )}

            {item.notes && (
              <p className={`${isWide ? "pl-[26px]" : "pl-[22px]"} text-[9.5px] text-neutral-600 italic leading-tight`}>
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
