"use client";

import KitchenReceipt from "./KitchenReceipt";
import ThermalPrintButton from "./ThermalPrintButton";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { 
  ChevronDown, 
  Trash2, 
  Edit3, 
  Minus, 
  Plus, 
  Percent, 
  Receipt,
  RotateCcw
} from "lucide-react";
import CustomizationModal from "./CustomizationModal";
import ProcessTransactionModal from "./ProcessTransactionModal";
import { getFreeTables, RESERVATIONS_UPDATED_EVENT } from "./reservationStore";

export default function OrderDetail({
  cartItems,
  onUpdateQuantity,
  onClearCart,
  onUpdateCustomization,
  onRemoveItem,
  customerInfo,
  onUpdateCustomerInfo,
  promoDiscount = 0,
  taxRate = 8,
}) {
  const receiptRef = useRef(null);
  const [editingItem, setEditingItem] = useState(null);
  const [isProcessModalOpen, setIsProcessModalOpen] = useState(false);
  const [promoCode, setPromoCode] = useState(promoDiscount);
  const [isChangingPromo, setIsChangingPromo] = useState(false);
  const [tempPromoInput, setTempPromoInput] = useState(promoDiscount.toString());
  const [freeTables, setFreeTables] = useState([]);

  useEffect(() => {
    const syncFreeTables = () => {
      const available = getFreeTables();
      setFreeTables(available);
    };

    syncFreeTables();
    window.addEventListener(RESERVATIONS_UPDATED_EVENT, syncFreeTables);
    window.addEventListener("storage", syncFreeTables);

    return () => {
      window.removeEventListener(RESERVATIONS_UPDATED_EVENT, syncFreeTables);
      window.removeEventListener("storage", syncFreeTables);
    };
  }, []);

  // Calculate totals
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discountAmount = subtotal > 0 ? (subtotal * promoCode) / 100 : 0;
  const taxAmount = subtotal > 0 ? (subtotal * taxRate) / 100 : 0;
  const total = Math.max(0, subtotal + taxAmount - discountAmount);

  const totals = {
    subtotal,
    tax: taxAmount,
    discount: discountAmount,
    total,
  };

  const handleApplyPromo = () => {
    const val = parseFloat(tempPromoInput);
    if (!isNaN(val) && val >= 0 && val <= 100) {
      setPromoCode(val);
    }
    setIsChangingPromo(false);
  };

  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <aside className="w-96 xl:w-105 bg-white dark:bg-[#161d19] border-l border-gray-200/80 dark:border-[#27352d] flex flex-col h-full shadow-sm transition-colors duration-200">
      {/* Title */}
      <div className="px-6 pt-5 pb-3">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Order Detail</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-6 space-y-4">
        {/* Customer Information Card */}
        <div className="bg-[#fbfbfa] dark:bg-[#1b241f] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-3.5 space-y-3">
          <span className="block text-xs font-bold text-gray-900 dark:text-gray-200">
            Customer Information
          </span>

          {/* Customer Name Input */}
          <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#2c3b32] rounded-xl px-3 py-1.5 focus-within:border-gray-400 dark:focus-within:border-emerald-600 transition">
            <label className="block text-[10px] text-gray-400 dark:text-gray-500 font-medium leading-none mb-1">
              Customer Name
            </label>
            <input
              type="text"
              value={customerInfo.name}
              onChange={(e) =>
                onUpdateCustomerInfo({ ...customerInfo, name: e.target.value })
              }
              placeholder="e.g. Angelina Jolie"
              className="w-full text-xs font-semibold text-gray-900 dark:text-gray-100 bg-transparent focus:outline-none"
            />
          </div>

          {/* Order Type & Select Table side-by-side */}
          <div className="grid grid-cols-2 gap-2">
            {/* Order Type Dropdown */}
            <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#2c3b32] rounded-xl px-3 py-1.5 relative">
              <label className="block text-[10px] text-gray-400 dark:text-gray-500 font-medium leading-none mb-1">
                Order Type
              </label>
              <div className="flex items-center justify-between">
                <select
                  value={customerInfo.orderType}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    const firstFreeTable = freeTables[0]?.name || "";
                    onUpdateCustomerInfo({
                      ...customerInfo,
                      orderType: nextType,
                      table:
                        nextType === "Dine in"
                          ? freeTables.some((t) => t.name === customerInfo.table)
                            ? customerInfo.table
                            : firstFreeTable
                          : "",
                    });
                  }}
                  className="w-full text-xs font-semibold text-gray-900 dark:text-gray-100 bg-transparent focus:outline-none appearance-none cursor-pointer pr-4"
                >
                  <option value="Dine in" className="dark:bg-[#161d19]">Dine in</option>
                  <option value="Takeaway" className="dark:bg-[#161d19]">Takeaway</option>
                  <option value="Delivery" className="dark:bg-[#161d19]">Delivery</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-5 pointer-events-none" />
              </div>
            </div>

            {/* Select Table Dropdown (disabled for Takeaway / Delivery; reads free tables for Dine in) */}
            {(() => {
              const isTableDisabled = customerInfo.orderType !== "Dine in";
              const isCurrentTableInFree = freeTables.some(
                (t) => t.name === customerInfo.table
              );
              return (
                <div
                  className={`border rounded-xl px-3 py-1.5 relative transition ${
                    isTableDisabled
                      ? "bg-gray-100/80 dark:bg-[#141a17] border-gray-200/70 dark:border-[#232f28] opacity-60 cursor-not-allowed"
                      : "bg-white dark:bg-[#161d19] border-gray-200 dark:border-[#2c3b32]"
                  }`}
                >
                  <label className="block text-[10px] text-gray-400 dark:text-gray-500 font-medium leading-none mb-1">
                    {isTableDisabled
                      ? "Select Table"
                      : `Select Table (${freeTables.length} free)`}
                  </label>
                  <div className="flex items-center justify-between">
                    <select
                      disabled={isTableDisabled || freeTables.length === 0}
                      value={isTableDisabled ? "" : customerInfo.table}
                      onChange={(e) =>
                        onUpdateCustomerInfo({ ...customerInfo, table: e.target.value })
                      }
                      className={`w-full text-xs font-semibold text-gray-900 dark:text-gray-100 bg-transparent focus:outline-none appearance-none pr-4 ${
                        isTableDisabled || freeTables.length === 0
                          ? "cursor-not-allowed text-gray-400 dark:text-gray-500"
                          : "cursor-pointer"
                      }`}
                    >
                      {isTableDisabled && (
                        <option value="" className="dark:bg-[#161d19]">
                          N/A ({customerInfo.orderType})
                        </option>
                      )}
                      {!isTableDisabled && freeTables.length === 0 && (
                        <option value="" className="dark:bg-[#161d19]">
                          No free tables
                        </option>
                      )}
                      {!isTableDisabled &&
                        customerInfo.table &&
                        !isCurrentTableInFree && (
                          <option value={customerInfo.table} className="dark:bg-[#161d19]">
                            {customerInfo.table} (Reserved Link)
                          </option>
                        )}
                      {freeTables.map((table) => (
                        <option
                          key={table.id}
                          value={table.name}
                          className="dark:bg-[#161d19]"
                        >
                          {table.name} ({table.capacity} seats)
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-5 pointer-events-none" />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Items Selected Header & Clear All */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold text-gray-900 dark:text-gray-200">
            {totalItemCount} {totalItemCount === 1 ? "item" : "items"} selected
          </span>
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs font-medium text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 underline transition cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Selected Cart Items List */}
        <div className="space-y-3">
          {cartItems.length === 0 ? (
            <div className="py-8 text-center text-gray-400 dark:text-gray-500 text-xs border border-dashed border-gray-200 dark:border-[#27352d] rounded-2xl">
              No items selected yet.
              <br />
              Tap &quot;Add to Cart&quot; on any product to begin.
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.cartItemId || item.id}
                className="bg-[#fbfbfa] dark:bg-[#1b241f] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-3 flex flex-col gap-2.5 transition hover:shadow-2xs"
              >
                {/* Top Row: Thumbnail, Name, and Edit/Customize Button */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={40}
                      height={40}
                      unoptimized
                      className="w-10 h-10 rounded-full object-cover shrink-0 shadow-2xs"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">
                        {item.name}
                      </h4>
                      {item.notes && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Edit / Customise Button */}
                  <button
                    type="button"
                    onClick={() => setEditingItem(item)}
                    className="flex items-center gap-1 text-[11px] font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white px-2 py-1 rounded-lg border border-gray-200 dark:border-[#2f3f36] bg-white dark:bg-[#202b25] hover:bg-gray-50 dark:hover:bg-[#26342d] transition shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                    <span>{item.hasCustomizations ? "Customise" : "Edit"}</span>
                  </button>
                </div>

                {/* Badges / Allergies / Addons row */}
                {(item.allergies?.length > 0 || item.extras?.length > 0) && (
                  <div className="flex flex-wrap gap-1.5 pl-12">
                    {item.allergies?.map((allergy) => (
                      <span
                        key={allergy}
                        className="text-[10px] bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 px-2 py-0.5 rounded-md font-medium"
                      >
                        {allergy}
                      </span>
                    ))}
                    {item.extras?.map((extra) => (
                      <span
                        key={extra.name}
                        className="text-[10px] bg-gray-100 dark:bg-[#222e27] text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-[#2f3f36] px-2 py-0.5 rounded-md font-medium"
                      >
                        {extra.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bottom Row: Quantity Stepper & Total Price */}
                <div className="flex items-center justify-between pl-12 pt-1 border-t border-gray-100 dark:border-[#27352d]">
                  {/* Quantity Stepper matching screenshot */}
                  <div className="flex items-center gap-1 bg-gray-100 dark:bg-[#161d19] border border-gray-200/80 dark:border-[#2c3b32] rounded-lg p-0.5">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => onUpdateQuantity(item.cartItemId || item.id, item.quantity - 1)}
                      className="w-5 h-5 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#222e28] rounded transition cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-semibold px-1 min-w-3.5 text-center text-gray-900 dark:text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => onUpdateQuantity(item.cartItemId || item.id, item.quantity + 1)}
                      className="w-5 h-5 flex items-center justify-center bg-[#254d38] dark:bg-[#2d6247] text-white hover:bg-[#1c3c2b] dark:hover:bg-[#357454] rounded transition cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Total item price */}
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium block leading-none">
                      Total
                    </span>
                    <span className="text-xs font-bold text-gray-900 dark:text-white">
                      Rs. {Math.round(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer / Calculations and Checkout */}
      <div className="p-6 border-t border-gray-200/80 dark:border-[#27352d] bg-white dark:bg-[#161d19] space-y-3.5 transition-colors duration-200">
        {/* Discount Promo Card */}
        <div className="bg-[#fbfbfa] dark:bg-[#1b241f] border border-gray-200/80 dark:border-[#27352d] rounded-2xl p-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Percent className="w-3.5 h-3.5" />
            </div>
            {isChangingPromo ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={tempPromoInput}
                  onChange={(e) => setTempPromoInput(e.target.value)}
                  className="w-14 px-1.5 py-0.5 text-xs border rounded text-gray-800 dark:text-gray-100 dark:bg-[#161d19] dark:border-[#2c3b32]"
                  min="0"
                  max="100"
                />
                <span className="text-xs text-gray-600 dark:text-gray-300">%</span>
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="text-[11px] bg-[#254d38] dark:bg-[#2d6247] text-white px-2 py-0.5 rounded font-semibold cursor-pointer"
                >
                  OK
                </button>
              </div>
            ) : (
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                Discount {promoCode}%
              </span>
            )}
          </div>
          {!isChangingPromo && (
            <button
              type="button"
              onClick={() => {
                setTempPromoInput(promoCode.toString());
                setIsChangingPromo(true);
              }}
              className="text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white underline transition cursor-pointer"
            >
              Change Promo
            </button>
          )}
        </div>

        {/* Pricing Breakdown */}
        <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-400 pt-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              Rs. {Math.round(subtotal).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Est. Tax (8% Card / 16% Cash·QR)</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              Rs. {Math.round(taxAmount).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-red-500 dark:text-red-400">
            <span>Discount ({promoCode}%)</span>
            <span className="font-semibold">
              -Rs. {Math.round(discountAmount).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-100 dark:border-[#27352d]">
            <span>Total</span>
            <span className="text-lg">Rs. {Math.round(total).toLocaleString()}</span>
          </div>
        </div>

        {cartItems.length > 0 && (
          <div hidden>
            <KitchenReceipt
              receiptRef={receiptRef}
              orderId="OPEN CART"
              receiptNumber="UNPAID"
              customerInfo={customerInfo}
              cartItems={cartItems}
            />
          </div>
        )}
        <ThermalPrintButton
          key={cartItems.length ? "cart" : "test"}
          kind={cartItems.length ? "kitchen" : "test"}
          receiptRef={receiptRef}
        >
          {cartItems.length ? "Print KOT" : "Test Printer"}
        </ThermalPrintButton>

        {/* Process Transaction Button */}
        <button
          type="button"
          disabled={cartItems.length === 0}
          onClick={() => setIsProcessModalOpen(true)}
          className={`w-full py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2.5 font-bold text-sm tracking-wide transition-all shadow-md active:scale-98 cursor-pointer ${
            cartItems.length === 0
              ? "bg-gray-200 dark:bg-[#1f2923] text-gray-400 dark:text-gray-600 cursor-not-allowed shadow-none"
              : "bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1c3c2b] dark:hover:bg-[#30684b] text-white hover:shadow-lg"
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Process Transaction</span>
        </button>
      </div>

      {/* Modals */}
      <CustomizationModal
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        item={editingItem}
        onSaveCustomization={onUpdateCustomization}
      />

      <ProcessTransactionModal
        isOpen={isProcessModalOpen}
        onClose={() => setIsProcessModalOpen(false)}
        customerInfo={customerInfo}
        totals={totals}
        cartItems={cartItems}
        onCompleteTransaction={onClearCart}
      />
    </aside>
  );
}
