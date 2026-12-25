"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { loadPrinterSettings } from "@/components/printer/core/settings.mjs";
import { LOGGED_IN_AGENT } from "./ordersStore";

export default function PosReceipt({
  receiptRef,
  receiptNumber,
  orderId,
  customerInfo,
  cartItems = [],
  totals = {},
  paymentMethod = "card",
  cashTendered = 0,
  changeDue = 0,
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
  const formattedDateTime = `${formattedDate} ${now.toLocaleTimeString(
    "en-GB",
    {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    },
  )}`;

  const validTillDate = new Date(
    now.getTime() + 10 * 24 * 60 * 60 * 1000,
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const subtotal = Number(totals.subtotal || 0);
  const tax = Number(totals.tax || 0);
  const taxRate = Number(totals.taxRate ?? (paymentMethod === "card" ? 8 : 16));
  const discount = Number(totals.discount || 0);
  const total = Number(totals.total || 0);

  const paymentLabel =
    paymentMethod === "card"
      ? "Credit / Card"
      : paymentMethod === "cash"
        ? "Cash"
        : "QRIS / Scan";

  const isWide = paperWidthMm === 80;

  return (
    <div
      ref={receiptRef}
      data-receipt="customer"
      data-paper={paperWidthMm}
      className={`bg-white text-neutral-900 font-mono leading-snug rounded-2xl border border-neutral-200 shadow-inner w-full mx-auto select-text ${
        isWide
          ? "max-w-[360px] p-5 sm:p-6 text-[12px]"
          : "max-w-[260px] p-3 text-[10.5px]"
      }`}
    >
      {/* Top Brand Logo & Store Header */}
      <div className="text-center space-y-1 pb-3">
        <div className="flex justify-center mb-1.5">
          <svg
            viewBox="0 0 32 32"
            className="w-8 h-8 text-neutral-900 fill-current"
          >
            <path d="M12.5 4C9.5 4 7 7.5 7 12c0 3.5 1.5 6 3.8 7.3l-1.8 4.2C8.6 24.3 9.4 25 10.3 25c.3 0 .7-.1.9-.3l4.3-3.6c.5.1 1 .2 1.5.2 6 0 10-5 10-10.5C27 6.5 20.5 4 12.5 4z" />
            <path
              d="M19.5 28c3 0 5.5-3.5 5.5-8 0-3.5-1.5-6-3.8-7.3l1.8-4.2c.4-.8-.4-1.5-1.3-1.5-.3 0-.7.1-.9.3l-4.3 3.6c-.5-.1-1-.2-1.5-.2-6 0-10 5-10 10.5C5 25.5 11.5 28 19.5 28z"
              opacity="0.65"
            />
          </svg>
        </div>
        <h3 className="text-sm font-bold tracking-wide text-neutral-900">
          DameosPOS Healthy Dining
        </h3>
        <p className="text-[10px] text-neutral-600"></p>
        <p className="text-[10px] text-neutral-600"></p>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Receipt Metadata including Table No & Customer Name */}
      {isWide ? (
        <>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] py-1 leading-tight">
            <div className="space-y-1 min-w-0">
              <div className="flex justify-between gap-1">
                <span className="text-neutral-500 shrink-0">Date:</span>
                <span className="font-semibold text-neutral-900 whitespace-nowrap">
                  {formattedDate}
                </span>
              </div>
              <div className="flex justify-between gap-1">
                <span className="text-neutral-500 shrink-0">Time:</span>
                <span className="font-semibold text-neutral-900 whitespace-nowrap">
                  {formattedTime}
                </span>
              </div>
              <div className="flex justify-between gap-1">
                <span className="text-neutral-500 shrink-0">Customer:</span>
                <span className="font-bold text-neutral-900 text-right break-words min-w-0">
                  {customerInfo?.name || "Walk-in Guest"}
                </span>
              </div>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex justify-between gap-1">
                <span className="text-neutral-500 shrink-0">Terminal:</span>
                <span className="font-semibold text-neutral-900 whitespace-nowrap">01</span>
              </div>
              <div className="flex justify-between gap-1">
                <span className="text-neutral-500 shrink-0">Cashier:</span>
                <span className="font-semibold text-neutral-900 text-right break-words min-w-0">
                  {LOGGED_IN_AGENT.name.split(" ")[0]}
                </span>
              </div>
              <div className="flex justify-between gap-1">
                <span className="text-neutral-500 shrink-0">Table No:</span>
                <span className="font-bold text-neutral-900 text-right whitespace-nowrap">
                  {customerInfo?.table || "Takeaway"}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-0.5 text-[10.5px] pt-0.5 pb-1 leading-tight">
            <div className="flex justify-between gap-2">
              <span className="text-neutral-500">
                Order ID:{" "}
                <strong className="text-neutral-900 tracking-wider">
                  {orderId}
                </strong>
              </span>
              <span className="text-neutral-600 font-semibold whitespace-nowrap">
                {customerInfo?.orderType || "Dine in"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-500">
                Receipt no.:{" "}
                <strong className="text-neutral-900">{receiptNumber}</strong>
              </span>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-0.5 text-[9.5px] py-0.5 leading-tight">
          {[
            { label: "Order ID", value: orderId, cls: "font-extrabold tracking-wide whitespace-nowrap" },
            { label: "Receipt", value: receiptNumber, cls: "font-bold whitespace-nowrap" },
            { label: "Type", value: customerInfo?.orderType || "Dine in", cls: "font-semibold" },
            { label: "Table", value: customerInfo?.table || "Takeaway", cls: "font-bold" },
            { label: "Date", value: `${formattedDate} ${formattedTime}`, cls: "font-semibold whitespace-nowrap" },
            { label: "Customer", value: customerInfo?.name || "Walk-in Guest", cls: "font-bold break-words" },
            { label: "Cashier", value: `${LOGGED_IN_AGENT.name} (${LOGGED_IN_AGENT.id})`, cls: "font-semibold break-words" },
            { label: "Terminal", value: "01", cls: "font-semibold whitespace-nowrap" },
          ].map(({ label, value, cls }) => (
            <div
              key={label}
              className="grid grid-cols-[58px_minmax(0,1fr)] gap-x-1.5 items-baseline"
            >
              <span className="text-neutral-500 whitespace-nowrap">{label}:</span>
              <span className={`text-neutral-900 text-right min-w-0 ${cls}`}>{value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2" />

      {/* Items Table Header */}
      <div
        data-receipt-row=""
        className={`grid font-bold text-neutral-800 py-1 ${
          isWide
            ? "grid-cols-[28px_1fr_32px_58px] gap-1.5 text-[10px]"
            : "grid-cols-[18px_minmax(0,1fr)_24px_50px] gap-1 text-[9.5px]"
        }`}
      >
        <span>{isWide ? "Sl no." : "#"}</span>
        <span>ITEM / SKU</span>
        <span className="text-center">QTY</span>
        <span className="text-right">PRICE</span>
      </div>

      <div className="border-t border-dashed border-neutral-300 my-1.5" />

      {/* Items Rows */}
      <div className="space-y-2 py-1">
        {cartItems.map((item, idx) => {
          const lineTotal = item.price * item.quantity;
          return (
            <div
              key={item.cartItemId || `${item.id}-${idx}`}
              className="space-y-0.5"
            >
              <div
                data-receipt-row=""
                className={`grid items-start ${
                  isWide
                    ? "grid-cols-[28px_1fr_32px_58px] gap-1.5 text-[10.5px]"
                    : "grid-cols-[18px_minmax(0,1fr)_24px_50px] gap-1 text-[10px]"
                }`}
              >
                <span className="text-neutral-700">{idx + 1}</span>
                <div className="min-w-0">
                  <p className="font-semibold text-neutral-900 leading-tight break-words">
                    {item.name}
                  </p>
                  <p className="text-[9px] text-neutral-500 uppercase">
                    SAJ
                    {String(item.id || idx + 1)
                      .toUpperCase()
                      .padStart(5, "0")}
                  </p>
                </div>
                <span className="text-center text-neutral-900">
                  {item.quantity}
                </span>
                <span className="text-right font-semibold text-neutral-900 whitespace-nowrap">
                  Rs.{Math.round(lineTotal).toLocaleString()}
                </span>
              </div>
              {item.notes && (
                <p className={`${isWide ? "pl-8.5" : "pl-[22px]"} text-[9px] text-neutral-500 italic`}>
                  * {item.notes}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Totals Section */}
      <div className={`space-y-1 ${isWide ? "pl-16 text-[10.5px]" : "pl-8 text-[10px]"}`}>
        <div className="flex justify-between text-neutral-700">
          <span>Subtotal</span>
          <span>Rs. {Math.round(subtotal).toLocaleString()}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-neutral-700">
            <span>Discount</span>
            <span>-Rs. {Math.round(discount).toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between text-neutral-700">
          <span>Sales tax ({taxRate}%)</span>
          <span>Rs. {Math.round(tax).toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-baseline pt-1.5 text-sm font-extrabold text-neutral-900">
          <span>Total</span>
          <span>Rs. {Math.round(total).toLocaleString()}</span>
        </div>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Payment Details */}
      <div className="space-y-1 text-[10px] py-0.5">
        <div className="flex justify-between">
          <span className="text-neutral-600">
            {paymentMethod === "card" ? "Card number" : "Payment ref"}
          </span>
          <span className="font-semibold text-neutral-900">
            {paymentMethod === "card"
              ? "—"
              : paymentMethod === "cash"
                ? `Tendered Rs. ${Math.round(Number(cashTendered || total)).toLocaleString()}`
                : "—"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-600">Payment type</span>
          <span className="font-semibold text-neutral-900">{paymentLabel}</span>
        </div>
        {paymentMethod === "cash" && (
          <div className="flex justify-between">
            <span className="text-neutral-600">Change due</span>
            <span className="font-semibold text-neutral-900">
              Rs. {Math.round(changeDue).toLocaleString()}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-neutral-600">Date / Time</span>
          <span className="font-semibold text-neutral-900">
            {formattedDateTime}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-600">Status</span>
          <span className="font-bold text-neutral-900">APPROVED</span>
        </div>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Thank you banner */}
      <p className="text-center font-bold tracking-wide text-[11px] text-neutral-900 py-1">
        THANK YOU FOR DINING WITH US!
      </p>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Promo Coupon Block (matching reference image) */}
      <div className="py-1.5 space-y-2">
        <p className="text-base tracking-widest text-neutral-700 font-normal">
          GET
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-extrabold tracking-tighter text-neutral-900 leading-none">
            20
          </span>
          <span className="text-xl font-bold text-neutral-900 tracking-wide">
            %OFF
          </span>
        </div>
        <p className="text-[9px] text-neutral-600 leading-relaxed">
          On your next in-store visit. Present at the time of order. Terms and
          conditions applied.
        </p>
        <div className="inline-block bg-neutral-900 text-white text-[9.5px] font-bold px-2.5 py-1 tracking-wider">
          VALID TILL {validTillDate}
        </div>
      </div>

      {/* Dashed Divider */}
      <div className="border-t border-dashed border-neutral-400 my-2.5" />

      {/* Customer Copy & Barcode */}
      <div className="text-center space-y-2 pt-0.5">
        <p className="text-[10px] font-semibold tracking-widest text-neutral-700">
          ******CUSTOMER COPY******
        </p>

        {/* Crisp Thermal Barcode */}
        <div className="flex justify-center">
          <svg
            viewBox="0 0 220 36"
            className="w-full max-w-[208px] h-9 text-neutral-900 fill-current"
            aria-label={`Barcode ${receiptNumber}`}
          >
            {[
              2, 5, 9, 11, 15, 19, 21, 26, 29, 31, 35, 39, 42, 44, 49, 52, 56,
              58, 63, 66, 70, 72, 77, 80, 83, 87, 91, 93, 98, 101, 105, 108,
              112, 115, 118, 123, 126, 129, 134, 137, 141, 144, 149, 152, 155,
              160, 163, 167, 170, 175, 178, 181, 186, 189, 193, 197, 200, 204,
              208, 212, 216,
            ].map((x, i) => (
              <rect
                key={x}
                x={x}
                y="0"
                width={i % 3 === 0 ? 2.5 : i % 2 === 0 ? 1.5 : 1}
                height="36"
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
