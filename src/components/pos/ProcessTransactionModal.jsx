"use client";

import ThermalPrintButton from "./ThermalPrintButton";
import { useState, useRef } from "react";
import {
  X,
  CreditCard,
  Banknote,
  QrCode,
  CheckCircle,
  Receipt,
  ChefHat,
} from "lucide-react";
import PosReceipt from "./PosReceipt";
import KitchenReceipt from "./KitchenReceipt";
import { addOrderFromPos } from "./ordersStore";

function generateOrderId() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "0123456789";
  const all = letters + digits;
  // Guarantee at least 2 letters and 2 digits in a 6-character alphanumeric Order ID
  const chars = [
    letters[Math.floor(Math.random() * letters.length)],
    letters[Math.floor(Math.random() * letters.length)],
    digits[Math.floor(Math.random() * digits.length)],
    digits[Math.floor(Math.random() * digits.length)],
    all[Math.floor(Math.random() * all.length)],
    all[Math.floor(Math.random() * all.length)],
  ];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function generateReceiptId(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);
  const sixDigits = String(Math.floor(100000 + Math.random() * 900000));
  return `${dd}${mm}${yy}${sixDigits}`;
}

export default function ProcessTransactionModal({
  isOpen,
  onClose,
  customerInfo,
  totals,
  cartItems,
  onCompleteTransaction,
}) {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cashTendered, setCashTendered] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState("");
  const [orderId, setOrderId] = useState("");
  const [paidAt, setPaidAt] = useState(null);
  const [receiptTab, setReceiptTab] = useState("customer"); // "customer" | "kitchen"

  const paying = useRef(false);
  if (!isOpen) return null;

  const subtotal = Number(totals?.subtotal || 0);
  const discountAmount = Number(totals?.discount || 0);
  const taxRate = paymentMethod === "card" ? 8 : 16;
  const dynamicTax = subtotal > 0 ? (subtotal * taxRate) / 100 : 0;
  const totalAmount = Math.max(0, subtotal + dynamicTax - discountAmount);
  const dynamicTotals = {
    subtotal,
    tax: dynamicTax,
    taxRate,
    discount: discountAmount,
    total: totalAmount,
  };

  const cashNum = parseFloat(cashTendered) || 0;
  const changeDue = Math.max(0, cashNum - totalAmount);

  const handlePay = async () => {
    if (paying.current) return;
    paying.current = true;
    const now = new Date();
    const nextReceipt = generateReceiptId(now);
    const nextOrderId = generateOrderId();

    setReceiptNumber(nextReceipt);
    setOrderId(nextOrderId);
    setPaidAt(now.toISOString());
    setReceiptTab("customer");
    try {
      await addOrderFromPos({
        paymentMethod,
        discount: discountAmount,
        orderId: nextOrderId,
        receiptNumber: nextReceipt,
        customerInfo,
        cartItems,
        total: totalAmount,
      });
      setIsSuccess(true);
    } catch (e) {
      alert(e.message);
    } finally {
      paying.current = false;
    }
  };

  const handleFinish = () => {
    setIsSuccess(false);
    onCompleteTransaction();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-lg w-full max-h-[92vh] shadow-2xl overflow-hidden flex flex-col transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {isSuccess ? "Transaction Receipt" : "Payment & Settlement"}
            </h2>
          </div>
          <button
            onClick={isSuccess ? handleFinish : onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {isSuccess ? (
          // Success & Thermal Receipts View (Customer + Kitchen)
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-gray-50/70 dark:bg-[#121815]">
            <div className="flex flex-col items-center gap-1 text-center">
              <div className="flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                <CheckCircle className="w-4 h-4" />
                <span>Payment Approved &bull; Order #{orderId}</span>
              </div>
              <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                Receipt ID: {receiptNumber}
              </p>
            </div>

            {/* Receipt Type Tabs */}
            <div className="grid grid-cols-2 gap-1.5 bg-gray-200/70 dark:bg-[#1e2722] p-1 rounded-xl max-w-90 mx-auto w-full text-xs">
              <button
                type="button"
                onClick={() => setReceiptTab("customer")}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
                  receiptTab === "customer"
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Customer</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptTab("kitchen")}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
                  receiptTab === "kitchen"
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-xs"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span>Kitchen</span>
              </button>
            </div>

            {receiptTab === "customer" && (
              <PosReceipt
                receiptNumber={receiptNumber}
                orderId={orderId}
                customerInfo={customerInfo}
                cartItems={cartItems}
                totals={dynamicTotals}
                paymentMethod={paymentMethod}
                cashTendered={cashNum}
                changeDue={changeDue}
                timestamp={paidAt}
              />
            )}

            {receiptTab === "kitchen" && (
              <KitchenReceipt
                receiptNumber={receiptNumber}
                orderId={orderId}
                customerInfo={customerInfo}
                cartItems={cartItems}
                timestamp={paidAt}
              />
            )}

            <div className="flex gap-3 pt-1 max-w-90 mx-auto w-full">
              <ThermalPrintButton
                key={receiptTab}
                kind={receiptTab}
                order={{
                  ...dynamicTotals, orderId, receiptNumber, items: cartItems, paymentMethod,
                  orderTime: new Date(paidAt).toLocaleString(),
                  tableNumber: customerInfo.orderType === "Dine in"
                    ? customerInfo.table || "Dine in" : customerInfo.orderType,
                  cashTendered: paymentMethod === "cash" ? cashNum : 0,
                  changeDue,
                }}
              >
                {receiptTab === "kitchen" ? "Print KOT" : "Print Receipt"}
              </ThermalPrintButton>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 py-2.5 rounded-xl bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1d3d2c] text-white text-xs font-semibold transition shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          // Payment Selection View
          <div className="p-6 space-y-5">
            {/* Amount to pay banner */}
            <div className="bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-600/30 rounded-2xl p-4 text-center space-y-1">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                Total Amount Due ({taxRate}%{" "}
                {paymentMethod === "card"
                  ? "Card"
                  : paymentMethod === "cash"
                    ? "Cash"
                    : "QR"}{" "}
                Tax)
              </span>
              <div className="text-3xl font-extrabold text-[#254d38] dark:text-emerald-400">
                Rs. {Math.round(totalAmount).toLocaleString()}
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Subtotal: Rs. {Math.round(subtotal).toLocaleString()} &bull; Tax
                ({taxRate}%): Rs. {Math.round(dynamicTax).toLocaleString()}
                {discountAmount > 0
                  ? ` • Discount: -Rs. ${Math.round(discountAmount).toLocaleString()}`
                  : ""}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {customerInfo.name} &bull; {customerInfo.orderType}
                {customerInfo.table ? ` (${customerInfo.table})` : ""}
              </p>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                Select Payment Method
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition cursor-pointer ${
                    paymentMethod === "card"
                      ? "border-[#254d38] dark:border-emerald-500 bg-[#f0f7f3] dark:bg-[#1c2e24] text-[#254d38] dark:text-emerald-400 font-semibold ring-1 ring-[#254d38] dark:ring-emerald-500"
                      : "border-gray-200 dark:border-[#27352d] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1e2722]"
                  }`}
                >
                  <CreditCard className="w-5 h-5 mb-1" />
                  <span className="text-xs">Card / Terminal</span>
                  <span className="text-[10px] opacity-75 mt-0.5">8% Tax</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition cursor-pointer ${
                    paymentMethod === "cash"
                      ? "border-[#254d38] dark:border-emerald-500 bg-[#f0f7f3] dark:bg-[#1c2e24] text-[#254d38] dark:text-emerald-400 font-semibold ring-1 ring-[#254d38] dark:ring-emerald-500"
                      : "border-gray-200 dark:border-[#27352d] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1e2722]"
                  }`}
                >
                  <Banknote className="w-5 h-5 mb-1" />
                  <span className="text-xs">Cash</span>
                  <span className="text-[10px] opacity-75 mt-0.5">16% Tax</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("qr")}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition cursor-pointer ${
                    paymentMethod === "qr"
                      ? "border-[#254d38] dark:border-emerald-500 bg-[#f0f7f3] dark:bg-[#1c2e24] text-[#254d38] dark:text-emerald-400 font-semibold ring-1 ring-[#254d38] dark:ring-emerald-500"
                      : "border-gray-200 dark:border-[#27352d] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1e2722]"
                  }`}
                >
                  <QrCode className="w-5 h-5 mb-1" />
                  <span className="text-xs">QRIS / Scan</span>
                  <span className="text-[10px] opacity-75 mt-0.5">16% Tax</span>
                </button>
              </div>
            </div>

            {/* Cash input calculation */}
            {paymentMethod === "cash" && (
              <div className="bg-gray-50 dark:bg-[#1e2722] p-3.5 rounded-2xl border border-gray-200 dark:border-[#27352d] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Cash Received (Rs.)
                  </label>
                  <div className="flex gap-1.5">
                    {[1000, 2000, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashTendered(amt.toString())}
                        className="px-2.5 py-1 text-xs bg-white dark:bg-[#23302a] border border-gray-200 dark:border-[#2f3f36] rounded-lg hover:bg-gray-100 dark:hover:bg-[#2b3a33] font-medium text-gray-900 dark:text-gray-100 cursor-pointer"
                      >
                        Rs. {amt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  step="1"
                  placeholder="e.g. 2000"
                  value={cashTendered}
                  onChange={(e) => setCashTendered(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-[#161d19] border border-gray-300 dark:border-[#2c3b32] rounded-xl text-sm font-semibold text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
                <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-200 dark:border-[#27352d]">
                  <span className="text-gray-500 dark:text-gray-400">
                    Change Due:
                  </span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    Rs. {Math.round(changeDue).toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 py-2.5 border border-gray-300 dark:border-[#2f3f36] text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-[#1e2722] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePay}
                className="flex-1 py-2.5 bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1d3d2c] text-white text-xs font-semibold rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Authorize & Complete Payment</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
