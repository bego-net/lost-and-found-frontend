/**
 * Shared Category Configuration
 * Single source of truth for all frontend category dropdowns, filters, and labels.
 *
 * Original legacy category values stored on older database records are preserved
 * and displayed gracefully without rewriting them.
 */

export const ITEM_CATEGORIES = [
  { value: "wallet", label: "Wallet" },
  { value: "purse", label: "Purse" },
  { value: "phone", label: "Phone" },
  { value: "charger", label: "Charger" },
  { value: "headset", label: "Headset" },
  { value: "glasses", label: "Glasses" },
  { value: "laptop", label: "Laptop" },
  { value: "bags", label: "Bags" },
  { value: "documents", label: "Documents" },
  { value: "keys", label: "Keys" },
  { value: "clothing", label: "Clothing" },
  { value: "jewelry", label: "Jewelry" },
  { value: "pets", label: "Pets" },
  { value: "other", label: "Other" },
];

export const LEGACY_CATEGORY_LABELS = {
  electronics: "Electronics (Legacy)",
  accessories: "Accessories (Legacy)",
  clothes: "Clothes (Legacy)",
  bag: "Bag (Legacy)",
  id: "ID Card (Legacy)",
  "personal items": "Personal Items (Legacy)",
  general: "General (Legacy)",
};

const LABEL_MAP = ITEM_CATEGORIES.reduce((acc, cat) => {
  acc[cat.value] = cat.label;
  return acc;
}, {});

/**
 * Get display label for any category value (canonical or legacy).
 */
export function getCategoryLabel(value) {
  if (!value) return "Other";
  const key = String(value).trim().toLowerCase();
  if (LABEL_MAP[key]) return LABEL_MAP[key];
  if (LEGACY_CATEGORY_LABELS[key]) return LEGACY_CATEGORY_LABELS[key].replace(" (Legacy)", "");
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Build select options that include the item's existing value if it is a legacy
 * category, so editing an older item never silently overwrites its category.
 */
export function getCategoryOptionsForItem(currentCategory) {
  if (!currentCategory) return ITEM_CATEGORIES;
  const key = String(currentCategory).trim().toLowerCase();
  const exists = ITEM_CATEGORIES.some((c) => c.value === key);
  if (exists) return ITEM_CATEGORIES;
  return [
    {
      value: currentCategory,
      label: LEGACY_CATEGORY_LABELS[key] || `${getCategoryLabel(currentCategory)} (Legacy)`,
    },
    ...ITEM_CATEGORIES,
  ];
}

/**
 * Check whether an item matches a selected category filter value.
 * Supports both original `category` and derived `normalizedCategory`.
 */
export function matchesCategoryFilter(item, selectedCategory) {
  if (!selectedCategory || selectedCategory === "all") return true;
  const target = selectedCategory.trim().toLowerCase();
  const raw = String(item?.category || "").trim().toLowerCase();
  const normalized = String(item?.normalizedCategory || "").trim().toLowerCase();
  return raw === target || normalized === target;
}
