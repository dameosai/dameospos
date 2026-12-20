"use client";

export const MENU_CATEGORIES_STORAGE_KEY = "DameosPOS_menu_categories";
export const MENU_PRODUCTS_STORAGE_KEY = "DameosPOS_menu_products";
export const MENU_UPDATED_EVENT = "DameosPOS_menu_updated";

const IMG = {
  wrap: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=400&q=80",
  sandwich:
    "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=400&q=80",
  fries:
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80",
  loadedFries:
    "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=400&q=80",
  deal: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80",
  burger:
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
  paratha:
    "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=400&q=80",
  wings:
    "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=400&q=80",
  nuggets:
    "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=400&q=80",
  pizzaClassic:
    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=400&q=80",
  pizzaSpecial:
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80",
  pizzaPremium:
    "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=400&q=80",
  pasta:
    "https://images.unsplash.com/photo-1621996346565-e3d5d6641806?auto=format&fit=crop&w=400&q=80",
  shake:
    "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80",
  coffee:
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=400&q=80",
  juice:
    "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=400&q=80",
  sauce:
    "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=400&q=80",
};

export const DEFAULT_MENU_IMAGE = IMG.deal;

export const MENU_ITEM_STATUSES = ["Available", "Last 5 items", "Sold out"];

import { list, save } from "../client";
export const INITIAL_MENU_CATEGORIES = [];
export const INITIAL_MENU_PRODUCTS = [];
export const getStoredCategories = () => list("categories");
export const getStoredProducts = () => list("products");
export function saveStoredCategories(data) {
  save("categories", data);
  notifyMenuChanged();
}
export function saveStoredProducts(data) {
  save("products", data);
  notifyMenuChanged();
}
function notifyMenuChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(MENU_UPDATED_EVENT));
}

export function createStoredCategory({ name, description = "" }) {
  const cleanName = String(name || "").trim();
  const cleanDescription = String(description || "").trim();
  if (!cleanName) {
    return { ok: false, error: "Category name is required." };
  }

  const categories = getStoredCategories();
  const duplicate = categories.some(
    (c) => c.name.trim().toLowerCase() === cleanName.toLowerCase(),
  );
  if (duplicate) {
    return { ok: false, error: `Category "${cleanName}" already exists.` };
  }

  const slug =
    cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "category";
  const suffix = Date.now().toString(36).slice(-4);
  const category = {
    id: `cat-${slug}-${suffix}`,
    name: cleanName,
    description: cleanDescription,
  };

  saveStoredCategories([...categories, category]);
  return { ok: true, category };
}

export function importStoredCategories(rows = []) {
  const categories = getStoredCategories();
  const seen = new Set(categories.map((c) => c.name.trim().toLowerCase()));
  const added = [];
  let skipped = 0;

  for (let i = 0; i < rows.length; i++) {
    const cleanName = String(rows[i]?.name || "").trim();
    const cleanDescription = String(rows[i]?.description || "").trim();
    if (!cleanName) {
      skipped++;
      continue;
    }
    const key = cleanName.toLowerCase();
    if (seen.has(key)) {
      skipped++;
      continue;
    }
    seen.add(key);
    const slug =
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "category";
    const suffix = `${Date.now().toString(36).slice(-4)}-${i}`;
    added.push({
      id: `cat-${slug}-${suffix}`,
      name: cleanName,
      description: cleanDescription,
    });
  }

  if (added.length > 0) {
    saveStoredCategories([...categories, ...added]);
  }
  return { ok: true, addedCount: added.length, skippedCount: skipped };
}

export function updateStoredCategory(categoryId, { name, description = "" }) {
  const cleanName = String(name || "").trim();
  const cleanDescription = String(description || "").trim();
  if (!cleanName) {
    return { ok: false, error: "Category name is required." };
  }

  const categories = getStoredCategories();
  const target = categories.find((c) => c.id === categoryId);
  if (!target) {
    return { ok: false, error: "Category not found." };
  }

  const duplicate = categories.some(
    (c) =>
      c.id !== categoryId &&
      c.name.trim().toLowerCase() === cleanName.toLowerCase(),
  );
  if (duplicate) {
    return { ok: false, error: `Category "${cleanName}" already exists.` };
  }

  const oldName = target.name;
  let updatedCategory = null;
  const nextCategories = categories.map((cat) => {
    if (cat.id !== categoryId) return cat;
    updatedCategory = {
      ...cat,
      name: cleanName,
      description: cleanDescription,
    };
    return updatedCategory;
  });

  if (oldName !== cleanName) {
    const products = getStoredProducts();
    const nextProducts = products.map((product) =>
      product.category === oldName
        ? { ...product, category: cleanName }
        : product,
    );
    saveStoredProducts(nextProducts);
  }

  saveStoredCategories(nextCategories);
  return { ok: true, category: updatedCategory, oldName };
}

export function deleteStoredCategory(
  categoryId,
  { deleteProducts = true, fallbackCategory = "" } = {},
) {
  const categories = getStoredCategories();
  const target = categories.find((c) => c.id === categoryId);
  if (!target) {
    return { ok: false, error: "Category not found." };
  }

  const nextCategories = categories.filter((c) => c.id !== categoryId);
  const products = getStoredProducts();
  let nextProducts = products;

  if (deleteProducts) {
    nextProducts = products.filter((p) => p.category !== target.name);
  } else if (fallbackCategory) {
    nextProducts = products.map((p) =>
      p.category === target.name ? { ...p, category: fallbackCategory } : p,
    );
  }

  if (typeof window !== "undefined") {
    saveStoredProducts(nextProducts);
  }
  saveStoredCategories(nextCategories);
  return { ok: true, category: target };
}

export function createStoredProduct({
  name,
  category,
  price,
  status = "Available",
  description = "",
  image = "",
}) {
  const cleanName = String(name || "").trim();
  const cleanCategory = String(category || "").trim();
  const numericPrice = Number(price);

  if (!cleanName) {
    return { ok: false, error: "Dish name is required." };
  }
  if (!cleanCategory) {
    return { ok: false, error: "Category is required." };
  }
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return { ok: false, error: "Please enter a valid price greater than 0." };
  }

  const products = getStoredProducts();
  const product = {
    id: `item-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    name: cleanName,
    category: cleanCategory,
    price: Math.round(numericPrice),
    status: MENU_ITEM_STATUSES.includes(status) ? status : "Available",
    description: String(description || "").trim(),
    image: String(image || "").trim() || DEFAULT_MENU_IMAGE,
  };

  saveStoredProducts([product, ...products]);
  return { ok: true, product };
}

export function updateStoredProduct(productId, updatedFields) {
  const products = getStoredProducts();
  const target = products.find((p) => p.id === productId);
  if (!target) {
    return { ok: false, error: "Menu item not found." };
  }

  const cleanName = String(updatedFields.name ?? target.name).trim();
  const cleanCategory = String(
    updatedFields.category ?? target.category,
  ).trim();
  const numericPrice = Number(updatedFields.price ?? target.price);

  if (!cleanName) {
    return { ok: false, error: "Dish name is required." };
  }
  if (!cleanCategory) {
    return { ok: false, error: "Category is required." };
  }
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return { ok: false, error: "Please enter a valid price greater than 0." };
  }

  let updatedProduct = null;
  const nextProducts = products.map((product) => {
    if (product.id !== productId) return product;
    updatedProduct = {
      ...product,
      name: cleanName,
      category: cleanCategory,
      price: Math.round(numericPrice),
      status: MENU_ITEM_STATUSES.includes(updatedFields.status)
        ? updatedFields.status
        : product.status,
      description: String(
        updatedFields.description ?? product.description ?? "",
      ).trim(),
      image:
        String(updatedFields.image ?? product.image ?? "").trim() ||
        DEFAULT_MENU_IMAGE,
    };
    return updatedProduct;
  });

  saveStoredProducts(nextProducts);
  return { ok: true, product: updatedProduct };
}

export function deleteStoredProduct(productId) {
  const products = getStoredProducts();
  const nextProducts = products.filter((p) => p.id !== productId);
  saveStoredProducts(nextProducts);
  return nextProducts;
}
