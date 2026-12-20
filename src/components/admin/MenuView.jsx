"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import {
  Layers,
  FolderPlus,
  Upload,
  Plus,
  Pencil,
  Trash2,
  Search,
  UtensilsCrossed,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import AdminLayout from "./AdminLayout";
import {
  CategoryFormModal,
  CategoryDeleteModal,
  MenuItemFormModal,
  MenuItemDeleteModal,
} from "./MenuModals";
import {
  INITIAL_MENU_CATEGORIES,
  INITIAL_MENU_PRODUCTS,
  DEFAULT_MENU_IMAGE,
  MENU_UPDATED_EVENT,
  getStoredCategories,
  getStoredProducts,
  createStoredCategory,
  importStoredCategories,
  updateStoredCategory,
  deleteStoredCategory,
  createStoredProduct,
  updateStoredProduct,
  deleteStoredProduct,
} from "./menuStore";

const STATUS_FILTERS = ["All", "Available", "Last 5 items", "Sold out"];

function getStatusBadgeClass(status) {
  switch (status) {
    case "Sold out":
      return "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50";
    case "Last 5 items":
      return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/40";
    case "Available":
    default:
      return "bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border-[#254d38]/20 dark:border-emerald-700/30";
  }
}

export default function MenuView() {
  const [categories, setCategories] = useState(INITIAL_MENU_CATEGORIES);
  const categoryCsvRef = useRef(null);

  const parseCsvLine = (line) => {
    const result = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const handleCategoryCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 1024 * 1024) {
      showNotice("error", "CSV file must be 1 MB or smaller.");
      return;
    }
    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) {
        showNotice("error", "CSV file is empty.");
        return;
      }
      if (lines.length > 201) {
        showNotice("error", "CSV file can contain at most 200 categories at a time.");
        return;
      }
      const firstCols = parseCsvLine(lines[0]).map((c) => c.toLowerCase());
      const hasHeader =
        firstCols[0] === "name" ||
        firstCols[0] === "category" ||
        firstCols[0] === "category name";
      const dataLines = hasHeader ? lines.slice(1) : lines;
      const rows = dataLines.map((line) => {
        const cols = parseCsvLine(line);
        return { name: cols[0] || "", description: cols[1] || "" };
      });
      const res = importStoredCategories(rows);
      setCategories(getStoredCategories());
      if (res.addedCount > 0) {
        showNotice(
          "success",
          `Imported ${res.addedCount} categor${res.addedCount === 1 ? "y" : "ies"}${res.skippedCount > 0 ? ` (${res.skippedCount} skipped)` : ""}.`,
        );
      } else {
        showNotice("warning", "No new categories found (all entries were empty or duplicates).");
      }
    } catch {
      showNotice("error", "Could not read CSV file.");
    }
  };
  const [products, setProducts] = useState(INITIAL_MENU_PRODUCTS);
  const [selectedCategoryName, setSelectedCategoryName] = useState("All");
  const [categorySearch, setCategorySearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isCreateCategoryOpen, setIsCreateCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);

  const [isCreateItemOpen, setIsCreateItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const syncMenu = () => {
      if (!cancelled) {
        setCategories(getStoredCategories());
        setProducts(getStoredProducts());
      }
    };

    Promise.resolve().then(syncMenu);

    window.addEventListener(MENU_UPDATED_EVENT, syncMenu);
    window.addEventListener("storage", syncMenu);

    return () => {
      cancelled = true;
      window.removeEventListener(MENU_UPDATED_EVENT, syncMenu);
      window.removeEventListener("storage", syncMenu);
    };
  }, []);

  const showNotice = (type, message) => {
    setNotice({ type, message });
    setTimeout(() => {
      setNotice((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const categoryCounts = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      map.set(product.category, (map.get(product.category) || 0) + 1);
    });
    return map;
  }, [products]);

  const activeCategoryObj = useMemo(() => {
    if (selectedCategoryName === "All") return null;
    return categories.find((c) => c.name === selectedCategoryName) || null;
  }, [categories, selectedCategoryName]);

  const effectiveSelectedCategory =
    selectedCategoryName === "All" || activeCategoryObj
      ? selectedCategoryName
      : "All";

  const filteredSidebarCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        (cat.description || "").toLowerCase().includes(q)
    );
  }, [categories, categorySearch]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory =
        effectiveSelectedCategory === "All" ||
        item.category === effectiveSelectedCategory;
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      if (!matchesCategory || !matchesStatus) return false;
      if (!q) return true;

      return (
        (item.name || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q)
      );
    });
  }, [products, effectiveSelectedCategory, statusFilter, searchQuery]);

  // Category Handlers
  const handleCreateCategory = ({ name, description }) => {
    const res = createStoredCategory({ name, description });
    if (!res.ok) return res;
    setCategories(getStoredCategories());
    setIsCreateCategoryOpen(false);
    setSelectedCategoryName(res.category.name);
    showNotice(
      "success",
      `Category "${res.category.name}" created and selected.`
    );
    return res;
  };

  const handleSaveEditCategory = ({ name, description }) => {
    if (!editingCategory) return { ok: false, error: "Category not found." };
    const res = updateStoredCategory(editingCategory.id, { name, description });
    if (!res.ok) return res;
    setCategories(getStoredCategories());
    setProducts(getStoredProducts());
    if (selectedCategoryName === res.oldName) {
      setSelectedCategoryName(res.category.name);
    }
    setEditingCategory(null);
    showNotice("success", `Category "${res.category.name}" updated.`);
    return res;
  };

  const handleConfirmDeleteCategory = (categoryId, options) => {
    const targetName = deletingCategory?.name;
    const res = deleteStoredCategory(categoryId, options);
    if (!res.ok) return;
    setCategories(getStoredCategories());
    setProducts(getStoredProducts());
    if (selectedCategoryName === targetName) {
      setSelectedCategoryName("All");
    }
    setDeletingCategory(null);
    showNotice("danger", `Category "${targetName}" deleted.`);
  };

  // Menu Item Handlers
  const handleCreateItem = (fields) => {
    const res = createStoredProduct(fields);
    if (!res.ok) return res;
    setProducts(getStoredProducts());
    setIsCreateItemOpen(false);
    showNotice(
      "success",
      `"${res.product.name}" added to ${res.product.category}.`
    );
    return res;
  };

  const handleSaveEditItem = (fields) => {
    if (!editingItem) return { ok: false, error: "Menu item not found." };
    const res = updateStoredProduct(editingItem.id, fields);
    if (!res.ok) return res;
    setProducts(getStoredProducts());
    setEditingItem(null);
    showNotice("success", `"${res.product.name}" updated successfully.`);
    return res;
  };

  const handleConfirmDeleteItem = (productId) => {
    const target = products.find((p) => p.id === productId);
    deleteStoredProduct(productId);
    setProducts(getStoredProducts());
    setDeletingItem(null);
    if (target) {
      showNotice(
        "danger",
        `"${target.name}" has been removed from ${target.category}.`
      );
    }
  };

  return (
    <AdminLayout
      title="Menu Handling"
      subtitle="Manage restaurant categories, dishes, pricing, and availability"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search dishes, descriptions, or categories... (Ctrl+/)"
    >
      <div className="space-y-5">
        {/* Feedback Notice */}
        {notice && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold border flex items-center justify-between gap-3 ${
              notice.type === "danger"
                ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300"
                : "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-[#254d38] dark:text-emerald-300"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {notice.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Two-Pane Layout: Categories Sub-Sidebar + Menu Items Panel */}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* Left Categories Sub-Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl shadow-xs overflow-hidden transition-colors">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-[#27352d] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/15 dark:border-emerald-700/30 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
                    Categories
                  </h2>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    {categories.length} total
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  ref={categoryCsvRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCategoryCsvUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => categoryCsvRef.current?.click()}
                  title="Upload Categories CSV (columns: name, description)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[#254d38] dark:text-emerald-300 bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/20 dark:border-emerald-700/30 hover:bg-[#e1efe7] dark:hover:bg-[#22392c] transition cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreateCategoryOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-white bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348] shadow-xs transition cursor-pointer shrink-0"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>New</span>
                </button>
              </div>
            </div>

            {/* Category Search Filter */}
            <div className="px-4 pt-3 pb-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  placeholder="Filter categories..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-[#f4f7f5] dark:bg-[#1e2722] border border-gray-200/80 dark:border-[#2c3b32] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:border-[#254d38] dark:focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Category List */}
            <div className="px-3 pb-3 space-y-1 max-h-120 overflow-y-auto admin-slim-scrollbar">
              {/* All Categories Row */}
              <button
                type="button"
                onClick={() => setSelectedCategoryName("All")}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-xs transition cursor-pointer ${
                  effectiveSelectedCategory === "All"
                    ? "bg-[#254d38] dark:bg-[#27533c] text-white font-semibold shadow-xs"
                    : "text-gray-700 dark:text-gray-300 font-medium hover:bg-[#f0f7f3] dark:hover:bg-[#1e2722]"
                }`}
              >
                <span className="truncate">All Categories</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    effectiveSelectedCategory === "All"
                      ? "bg-white/20 text-white"
                      : "bg-[#f4f7f5] dark:bg-[#202a24] text-gray-600 dark:text-gray-300"
                  }`}
                >
                  {products.length}
                </span>
              </button>

              {filteredSidebarCategories.length === 0 ? (
                <p className="text-[11px] text-gray-400 text-center py-6">
                  No categories match &quot;{categorySearch}&quot;.
                </p>
              ) : (
                filteredSidebarCategories.map((cat) => {
                  const isActive = effectiveSelectedCategory === cat.name;
                  const count = categoryCounts.get(cat.name) || 0;

                  return (
                    <div
                      key={cat.id}
                      className={`group flex items-center gap-1.5 px-2.5 py-2 rounded-2xl transition ${
                        isActive
                          ? "bg-[#f0f7f3] dark:bg-[#192b21] border border-[#254d38]/25 dark:border-emerald-700/40"
                          : "border border-transparent hover:bg-[#f4f7f5] dark:hover:bg-[#1b241f]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCategoryName(cat.name)}
                        title={cat.description || cat.name}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs truncate ${
                              isActive
                                ? "font-bold text-[#254d38] dark:text-emerald-400"
                                : "font-semibold text-gray-800 dark:text-gray-200"
                            }`}
                          >
                            {cat.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              isActive
                                ? "bg-[#254d38] dark:bg-[#27533c] text-white"
                                : "bg-gray-100 dark:bg-[#202a24] text-gray-600 dark:text-gray-400"
                            }`}
                          >
                            {count}
                          </span>
                        </div>
                        {cat.description && (
                          <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                            {cat.description}
                          </p>
                        )}
                      </button>

                      {/* Edit & Delete Category Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingCategory(cat)}
                          title={`Edit ${cat.name}`}
                          aria-label={`Edit category ${cat.name}`}
                          className="w-6 h-6 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-[#254d38] hover:text-white dark:hover:bg-[#27533c] flex items-center justify-center transition cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCategory(cat)}
                          title={`Delete ${cat.name}`}
                          aria-label={`Delete category ${cat.name}`}
                          className="w-6 h-6 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-red-600 hover:text-white flex items-center justify-center transition cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Menu Items Panel */}
          <section className="flex-1 min-w-0 w-full bg-white dark:bg-[#161d19] border border-gray-200/90 dark:border-[#27352d] rounded-3xl shadow-xs overflow-hidden transition-colors">
            {/* Panel Header */}
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#27352d] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/15 dark:border-emerald-700/30 flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight truncate">
                      {activeCategoryObj
                        ? activeCategoryObj.name
                        : "All Menu Items"}
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#f0f7f3] dark:bg-[#192b21] text-[#254d38] dark:text-emerald-400 border border-[#254d38]/20 dark:border-emerald-700/30">
                      {filteredProducts.length} dishes
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                    {activeCategoryObj?.description ||
                      "All dishes across active menu categories"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeCategoryObj && (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(activeCategoryObj)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#f4f7f5] dark:bg-[#1e2722] text-gray-700 dark:text-gray-200 hover:bg-[#e8efe9] dark:hover:bg-[#25322b] border border-gray-200/80 dark:border-[#2c3b32] transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit Category</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCategory(activeCategoryObj)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white border border-red-200/80 dark:border-red-900/50 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Category</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setIsCreateItemOpen(true)}
                  disabled={categories.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#254d38] hover:bg-[#1b3a2a] dark:bg-[#27533c] dark:hover:bg-[#2f6348] disabled:opacity-60 shadow-xs transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Menu Item</span>
                </button>
              </div>
            </div>

            {/* Status Filter Pills Bar */}
            <div className="px-6 py-3 border-b border-gray-100 dark:border-[#27352d] bg-[#fbfbfa] dark:bg-[#141a17] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {STATUS_FILTERS.map((status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#254d38] dark:bg-[#27533c] text-white shadow-2xs"
                          : "bg-white dark:bg-[#1e2722] text-gray-700 dark:text-gray-300 border border-gray-200/80 dark:border-[#27352d] hover:bg-[#f0f7f3] dark:hover:bg-[#25322b]"
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>

              {(searchQuery ||
                statusFilter !== "All" ||
                effectiveSelectedCategory !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("All");
                    setSelectedCategoryName("All");
                  }}
                  className="text-xs font-semibold text-[#254d38] dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Reset all filters
                </button>
              )}
            </div>

            {/* Menu Items Table */}
            {filteredProducts.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {categories.length === 0
                    ? "Create a category first to start adding menu items."
                    : "No dishes found for this category or filter."}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {categories.length === 0
                    ? "Use the New button in the Categories sidebar."
                    : "Add a new dish to this category or reset your search filters."}
                </p>
                <div className="pt-1 flex items-center justify-center gap-2.5">
                  {categories.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setIsCreateItemOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#254d38] dark:bg-[#27533c] text-white text-xs font-bold hover:bg-[#1c3c2b] transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Menu Item</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsCreateCategoryOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#254d38] dark:bg-[#27533c] text-white text-xs font-bold hover:bg-[#1c3c2b] transition cursor-pointer"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      <span>Create Category</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="max-h-140 overflow-auto admin-slim-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-[#f0f5f2] dark:bg-[#1b241f] shadow-[0_1px_0_0_rgba(209,213,219,1)] dark:shadow-[0_1px_0_0_rgba(39,53,45,1)]">
                    <tr className="text-[11px] font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                      <th className="px-6 py-3.5">Dish</th>
                      <th className="px-6 py-3.5">Category</th>
                      <th className="px-6 py-3.5">Price</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#27352d] text-xs">
                    {filteredProducts.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-[#f4f7f5] dark:hover:bg-[#1b241f] transition-colors"
                      >
                        {/* Dish */}
                        <td className="px-6 py-3.5 max-w-xs">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl overflow-hidden border border-gray-200 dark:border-[#27352d] bg-white dark:bg-[#161d19] shrink-0">
                              <Image
                                src={item.image || DEFAULT_MENU_IMAGE}
                                alt={item.name}
                                width={44}
                                height={44}
                                unoptimized
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-gray-900 dark:text-white truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                                {item.description || "No description"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#f4f7f5] dark:bg-[#1e2722] text-gray-700 dark:text-gray-200 border border-gray-200/80 dark:border-[#2c3b32]">
                            {item.category}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <span className="font-mono font-bold text-sm text-gray-900 dark:text-white">
                            Rs. {Number(item.price || 0).toLocaleString()}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-3.5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingItem(item)}
                              title={`Edit ${item.name}`}
                              aria-label={`Edit ${item.name}`}
                              className="w-8 h-8 rounded-xl bg-[#f0f7f3] dark:bg-[#192b21] hover:bg-[#254d38] dark:hover:bg-[#27533c] text-[#254d38] dark:text-emerald-400 hover:text-white border border-[#254d38]/20 dark:border-emerald-700/30 flex items-center justify-center transition cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingItem(item)}
                              title={`Delete ${item.name}`}
                              aria-label={`Delete ${item.name}`}
                              className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-600 dark:hover:bg-red-600 text-red-600 dark:text-red-400 hover:text-white border border-red-200/80 dark:border-red-900/50 flex items-center justify-center transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Create Category Modal */}
      {isCreateCategoryOpen && (
        <CategoryFormModal
          key="create-category"
          isOpen
          mode="create"
          onClose={() => setIsCreateCategoryOpen(false)}
          onSave={handleCreateCategory}
        />
      )}

      {/* Edit Category Modal */}
      {editingCategory && (
        <CategoryFormModal
          key={editingCategory.id}
          isOpen
          mode="edit"
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
          onSave={handleSaveEditCategory}
        />
      )}

      {/* Delete Category Modal */}
      {deletingCategory && (
        <CategoryDeleteModal
          key={deletingCategory.id}
          isOpen
          category={deletingCategory}
          itemCount={categoryCounts.get(deletingCategory.name) || 0}
          availableCategories={categories}
          onClose={() => setDeletingCategory(null)}
          onConfirm={handleConfirmDeleteCategory}
        />
      )}

      {/* Add Menu Item Modal */}
      {isCreateItemOpen && (
        <MenuItemFormModal
          key="create-menu-item"
          isOpen
          mode="create"
          categories={categories}
          defaultCategory={effectiveSelectedCategory}
          onClose={() => setIsCreateItemOpen(false)}
          onSave={handleCreateItem}
        />
      )}

      {/* Edit Menu Item Modal */}
      {editingItem && (
        <MenuItemFormModal
          key={editingItem.id}
          isOpen
          mode="edit"
          item={editingItem}
          categories={categories}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveEditItem}
        />
      )}

      {/* Delete Menu Item Modal */}
      {deletingItem && (
        <MenuItemDeleteModal
          key={deletingItem.id}
          isOpen
          item={deletingItem}
          onClose={() => setDeletingItem(null)}
          onConfirm={handleConfirmDeleteItem}
        />
      )}
    </AdminLayout>
  );
}
