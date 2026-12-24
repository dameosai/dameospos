"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import {
  X,
  Layers,
  FolderPlus,
  Save,
  Trash2,
  AlertTriangle,
  UtensilsCrossed,
  Camera,
  Link2,
  Tag,
  DollarSign,
  FileText,
  ChevronDown,
} from "lucide-react";
import { DEFAULT_MENU_IMAGE, MENU_ITEM_STATUSES } from "./menuStore";

/**
 * Modal to create or edit a menu category.
 */
export function CategoryFormModal({
  isOpen,
  mode = "create",
  category,
  onClose,
  onSave,
}) {
  const isCreate = mode === "create";
  const [name, setName] = useState(() => category?.name || "");
  const [description, setDescription] = useState(
    () => category?.description || ""
  );
  const [error, setError] = useState("");

  if (!isOpen || (!isCreate && !category)) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const result = onSave({ name, description });
    if (result && !result.ok) {
      setError(result.error || "Failed to save category.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-3xl max-w-md w-full shadow-2xl overflow-hidden transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center">
              {isCreate ? (
                <FolderPlus className="w-4 h-4" />
              ) : (
                <Layers className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                {isCreate ? "Create New Category" : "Edit Category"}
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {isCreate
                  ? "Organize dishes into a new menu section"
                  : `Updating category "${category.name}"`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close category modal"
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-gray-400" />
              <span>Category Name *</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., BBQ Platters"
              className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-gray-400" />
              <span>Description (optional)</span>
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary for this category..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-gray-100 dark:border-[#27352d] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#27352d] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348] shadow-xs transition cursor-pointer"
            >
              {isCreate ? (
                <FolderPlus className="w-3.5 h-3.5" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{isCreate ? "Create Category" : "Save Category"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Confirmation modal to delete a category (optionally deleting or moving attached menu items).
 */
export function CategoryDeleteModal({
  isOpen,
  category,
  itemCount = 0,
  availableCategories = [],
  onClose,
  onConfirm,
}) {
  const otherCategories = availableCategories.filter(
    (c) => c.id !== category?.id
  );
  const [actionMode, setActionMode] = useState("delete");
  const [fallbackCategory, setFallbackCategory] = useState(
    () => otherCategories[0]?.name || ""
  );

  if (!isOpen || !category) return null;

  const canMove = itemCount > 0 && otherCategories.length > 0;
  const resolvedFallback = otherCategories.some(
    (c) => c.name === fallbackCategory
  )
    ? fallbackCategory
    : otherCategories[0]?.name || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-3xl max-w-md w-full shadow-2xl overflow-hidden transition-colors">
        <div className="p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-900/40 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
              Delete Category?
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed">
              You are about to remove the{" "}
              <span className="font-bold text-gray-800 dark:text-gray-200">
                {category.name}
              </span>{" "}
              category from the menu directory.
            </p>
          </div>

          {itemCount > 0 ? (
            <div className="text-left p-3.5 rounded-2xl bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] space-y-2.5">
              <p className="text-xs font-bold text-gray-800 dark:text-gray-200">
                This category currently has{" "}
                <span className="text-[#254d38] dark:text-emerald-400">
                  {itemCount} menu item{itemCount === 1 ? "" : "s"}
                </span>
                :
              </p>

              <label className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="radio"
                  name="category-delete-action"
                  checked={actionMode === "delete"}
                  onChange={() => setActionMode("delete")}
                  className="accent-red-600"
                />
                <span>Delete all {itemCount} item(s) in this category</span>
              </label>

              {canMove && (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer">
                    <input
                      type="radio"
                      name="category-delete-action"
                      checked={actionMode === "move"}
                      onChange={() => setActionMode("move")}
                      className="accent-[#254d38]"
                    />
                    <span>Move item(s) to another category:</span>
                  </label>

                  {actionMode === "move" && (
                    <div className="relative pl-6">
                      <select
                        value={resolvedFallback}
                        onChange={(e) => setFallbackCategory(e.target.value)}
                        className="w-full appearance-none pl-3 pr-8 py-2 text-xs bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] cursor-pointer"
                      >
                        {otherCategories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] text-xs text-gray-600 dark:text-gray-300">
              No menu items are assigned to this category.
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#27352d] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() =>
                onConfirm(category.id, {
                  deleteProducts: actionMode === "delete" || !canMove,
                  fallbackCategory: resolvedFallback,
                })
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-xs transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Category</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Modal to create or edit a menu dish item.
 */
export function MenuItemFormModal({
  isOpen,
  mode = "create",
  item,
  categories = [],
  defaultCategory = "",
  onClose,
  onSave,
}) {
  const isCreate = mode === "create";
  const initialCategory =
    item?.category ||
    (defaultCategory && defaultCategory !== "All" ? defaultCategory : "") ||
    categories[0]?.name ||
    "";

  const [form, setForm] = useState(() => ({
    name: item?.name || "",
    category: initialCategory,
    price: item?.price !== undefined ? String(item.price) : "",
    status: item?.status || "Available",
    description: item?.description || "",
    image: item?.image || DEFAULT_MENU_IMAGE,
  }));
  const [pendingImageFile, setPendingImageFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  if (!isOpen || (!isCreate && !item)) return null;

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setPendingImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);

    let imageUrl = form.image.trim() || DEFAULT_MENU_IMAGE;

    try {
      if (pendingImageFile) {
        const formData = new FormData();
        formData.append("file", pendingImageFile);
        formData.append("userId", item?.id || "DISH");
        formData.append("name", form.name.trim() || "Dish");

        const res = await fetch("/api/profile/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.url) {
          setError(data?.error || "Image upload failed. Please upload a valid PNG, JPEG, or WebP image (max 2 MB).");
          setIsSaving(false);
          return;
        }
        imageUrl = data.url;
      } else if (
        imageUrl &&
        !/^\/(api\/images|logo)\/[a-zA-Z0-9._-]+$/.test(imageUrl) &&
        !/^https:\/\//i.test(imageUrl)
      ) {
        setError("Image URL must be an uploaded image path or an https:// URL.");
        setIsSaving(false);
        return;
      }

      const result = onSave({
        name: form.name.trim(),
        category: form.category,
        price: Number(form.price),
        status: form.status,
        description: form.description.trim(),
        image: imageUrl,
      });

      if (result && !result.ok) {
        setError(result.error || "Failed to save menu item.");
      }
    } catch (err) {
      setError(err?.message || "Failed to save menu item.");
    } finally {
      setIsSaving(false);
    }
  };

  const previewSrc = form.image.trim() || DEFAULT_MENU_IMAGE;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-3xl max-w-xl w-full max-h-[90vh] shadow-2xl overflow-hidden flex flex-col transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                {isCreate ? "Add Menu Item" : "Edit Menu Item"}
              </h2>
              <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                {isCreate
                  ? `Category: ${form.category || "Select a category"}`
                  : `ID: ${item.id} • ${form.category}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish modal"
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#202a24] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto admin-slim-scrollbar p-6 space-y-4"
        >
          {/* Image Banner */}
          <div className="p-4 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/15 dark:border-emerald-700/30 flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#254d38] dark:border-emerald-500 bg-white dark:bg-[#161d19]">
                <Image
                  src={previewSrc}
                  alt={form.name || "Menu dish preview"}
                  width={64}
                  height={64}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload Dish Photo"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#192b21] transition cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                {form.name.trim() || "New Dish"}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                {form.category || "No category"} &bull;{" "}
                {form.price ? `Rs. ${Number(form.price).toLocaleString()}` : "Price pending"}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1.5 text-[11px] font-bold text-[#254d38] dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Upload Dish Photo
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Dish Name */}
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
              <UtensilsCrossed className="w-3.5 h-3.5 text-gray-400" />
              <span>Dish Name *</span>
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g., Zinger Crunch Burger"
              className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
            />
          </div>

          {/* Category & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-gray-400" />
                <span>Category *</span>
              </label>
              <div className="relative">
                <select
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="w-full appearance-none pl-3.5 pr-8 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 cursor-pointer"
                >
                  {categories.length === 0 ? (
                    <option value="">No categories available</option>
                  ) : (
                    categories.map((cat) => (
                      <option
                        key={cat.id}
                        value={cat.name}
                        className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100"
                      >
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                <span>Price (Rs.) *</span>
              </label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={form.price}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price: e.target.value }))
                }
                placeholder="e.g., 549"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Availability Status & Image URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-gray-400" />
                <span>Availability Status</span>
              </label>
              <div className="relative">
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="w-full appearance-none pl-3.5 pr-8 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 cursor-pointer"
                >
                  {MENU_ITEM_STATUSES.map((statusOption) => (
                    <option
                      key={statusOption}
                      value={statusOption}
                      className="bg-white text-gray-900 dark:bg-[#161d19] dark:text-gray-100"
                    >
                      {statusOption}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-gray-400" />
                <span>Image URL (optional)</span>
              </label>
              <input
                type="text"
                value={form.image}
                onChange={(e) => {
                  setPendingImageFile(null);
                  setForm((prev) => ({ ...prev, image: e.target.value }));
                }}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-gray-400" />
              <span>Description (optional)</span>
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Ingredients, portion size, or serving notes (optional)..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-gray-100 dark:border-[#27352d] flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#27352d] disabled:opacity-60 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || categories.length === 0}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348] disabled:opacity-60 shadow-xs transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {isSaving
                  ? isCreate
                    ? "Adding..."
                    : "Saving..."
                  : isCreate
                    ? "Add Menu Item"
                    : "Save Changes"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Confirmation modal to delete a menu item.
 */
export function MenuItemDeleteModal({ isOpen, item, onClose, onConfirm }) {
  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white dark:bg-[#161d19] border border-gray-200 dark:border-[#27352d] rounded-3xl max-w-md w-full shadow-2xl overflow-hidden transition-colors">
        <div className="p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-900/40 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
              Delete Menu Item?
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed">
              This will permanently remove{" "}
              <span className="font-bold text-gray-800 dark:text-gray-200">
                {item.name}
              </span>{" "}
              from the menu catalog and POS terminal.
            </p>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#27352d] text-left">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200 dark:border-[#27352d] shrink-0 bg-white dark:bg-[#161d19]">
              <Image
                src={item.image || DEFAULT_MENU_IMAGE}
                alt={item.name}
                width={48}
                height={48}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                {item.name}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                {item.category} &bull; Rs. {Number(item.price || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-[#1e2722] hover:bg-gray-200 dark:hover:bg-[#27352d] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(item.id)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-xs transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Dish</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
