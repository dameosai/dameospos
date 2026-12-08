"use client";

import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";

const COMMON_ALLERGIES = ["Nuts Allergy", "Gluten Free", "Dairy Free", "Egg Allergy"];
const COMMON_REMOVALS = ["No Tomato", "No Onion", "No chia seeds", "No Dressing", "No Mayo"];
const COMMON_EXTRAS = [
  { name: "Special Sauce", price: 59 },
  { name: "Cheese Slice", price: 89 },
  { name: "Extra Cheese", price: 99 },
  { name: "Extra Chicken", price: 99 },
];

export default function CustomizationModal({ isOpen, onClose, item, onSaveCustomization }) {
  const [allergies, setAllergies] = useState([]);
  const [removals, setRemovals] = useState([]);
  const [extras, setExtras] = useState([]);
  const [specialNote, setSpecialNote] = useState("");

  useEffect(() => {
    if (!item) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setAllergies(item.allergies || []);
      setRemovals(item.removals || (item.notes ? [item.notes] : []));
      setExtras(item.extras || []);
      setSpecialNote(item.specialNote || "");
    });
    return () => {
      cancelled = true;
    };
  }, [item]);

  if (!isOpen || !item) return null;

  const toggleArrayItem = (list, setList, val) => {
    if (list.includes(val)) {
      setList(list.filter((x) => x !== val));
    } else {
      setList([...list, val]);
    }
  };

  const handleSave = () => {
    onSaveCustomization(item.cartItemId || item.id, {
      allergies,
      removals,
      extras,
      specialNote,
      notes: removals.length > 0 ? removals.join(", ") : specialNote || "Standard preparation",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#161d19] border border-gray-100 dark:border-[#27352d] rounded-3xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Customise Order</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Allergies Alerts */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              Allergy Alerts
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_ALLERGIES.map((allergy) => {
                const isSelected = allergies.includes(allergy);
                return (
                  <button
                    key={allergy}
                    type="button"
                    onClick={() => toggleArrayItem(allergies, setAllergies, allergy)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      isSelected
                        ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-300 dark:border-red-900 font-semibold"
                        : "bg-gray-50 dark:bg-[#1e2722] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-[#27352d] hover:bg-gray-100 dark:hover:bg-[#26322b]"
                    }`}
                  >
                    {allergy}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Removals / Exclusions */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              Hold / Exclude
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_REMOVALS.map((rem) => {
                const isSelected = removals.includes(rem);
                return (
                  <button
                    key={rem}
                    type="button"
                    onClick={() => toggleArrayItem(removals, setRemovals, rem)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      isSelected
                        ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-900 font-semibold"
                        : "bg-gray-50 dark:bg-[#1e2722] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-[#27352d] hover:bg-gray-100 dark:hover:bg-[#26322b]"
                    }`}
                  >
                    {rem}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add-on Extras */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              Add Extras
            </label>
            <div className="grid grid-cols-2 gap-2">
              {COMMON_EXTRAS.map((extra) => {
                const isSelected = extras.some((e) => e.name === extra.name);
                return (
                  <button
                    key={extra.name}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setExtras(extras.filter((e) => e.name !== extra.name));
                      } else {
                        setExtras([...extras, extra]);
                      }
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs text-left transition cursor-pointer ${
                      isSelected
                        ? "bg-[#f0f7f3] dark:bg-[#1c2e24] border-[#254d38] dark:border-emerald-500 text-[#254d38] dark:text-emerald-400 font-semibold"
                        : "bg-gray-50 dark:bg-[#1e2722] border-gray-200 dark:border-[#27352d] text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#26322b]"
                    }`}
                  >
                    <span>{extra.name}</span>
                    <span className="text-gray-500 dark:text-gray-400 font-normal">
                      +Rs. {extra.price.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special Instructions Note */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              Kitchen Note
            </label>
            <textarea
              rows={2}
              value={specialNote}
              onChange={(e) => setSpecialNote(e.target.value)}
              placeholder="e.g. Extra spicy, dressing on the side..."
              className="w-full p-3 rounded-xl border border-gray-200 dark:border-[#2c3b32] text-xs text-gray-800 dark:text-gray-100 bg-white dark:bg-[#1e2722] placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-gray-50 dark:bg-[#121815] border-t border-gray-100 dark:border-[#27352d] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-semibold bg-[#254d38] dark:bg-[#27533c] hover:bg-[#1d3d2c] text-white rounded-xl shadow-xs transition cursor-pointer"
          >
            Apply Customization
          </button>
        </div>
      </div>
    </div>
  );
}
