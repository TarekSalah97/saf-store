import type { Product, Variant } from "./medusa/types";

/** Keep in sync with FREE_SHIPPING_THRESHOLD in apps/backend/src/scripts/seed.ts (EGP). */
export const FREE_SHIPPING_THRESHOLD = 2000;
/** Lowest delivery fee (Alexandria zone), used for "delivery from …" copy. */
export const DELIVERY_FROM = 60;

const egp = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  currencyDisplay: "code",
  maximumFractionDigits: 0,
});

/** "EGP 1,450" — prices in Medusa are whole pounds, VAT-inclusive. */
export function formatPrice(amount: number | null | undefined) {
  return egp.format(Math.round(amount ?? 0)).replace(/ /g, " ");
}

/** Brand colourway swatches. Option values can override with metadata.hex in the dashboard. */
const SWATCHES: Record<string, string> = {
  "cherry red": "#8e1826",
  cherry: "#8e1826",
  "ice blue": "#dee9f2",
  ice: "#dee9f2",
  "dark chocolate": "#3c2722",
  chocolate: "#3c2722",
  white: "#ffffff",
  black: "#1a1a1a",
  // SS27 line-sheet colours (yarn codes in brackets)
  sand: "#d3b98f", // 836
  stone: "#75706a", // 1705
  burgundy: "#3d0c14", // 3694
  camel: "#b0936c", // 666
  espresso: "#241008", // 6745
  sage: "#566b4e", // 8161
  ivory: "#f7efdd", // 101
  navy: "#0e1230", // 4121
  brown: "#2e1a10", // 6920
};

export function swatchFor(value: string, metadata?: Record<string, unknown> | null) {
  const hex = metadata?.hex;
  if (typeof hex === "string" && /^#[0-9a-f]{3,8}$/i.test(hex)) return hex;
  return SWATCHES[value.trim().toLowerCase()] ?? "#c9c2bf";
}

/** Matches "Colour" or "Color"; and "Size". */
export const isColourOption = (title: string) => /^colou?r$/i.test(title.trim());
export const isSizeOption = (title: string) => /^size$/i.test(title.trim());

export function variantPrice(v: Variant) {
  return v.calculated_price?.calculated_amount ?? null;
}

export function variantOnSale(v: Variant) {
  const p = v.calculated_price;
  return !!p && p.original_amount != null && p.calculated_amount != null && p.calculated_amount < p.original_amount;
}

export function inStock(v: Variant) {
  if (!v.manage_inventory || v.allow_backorder) return true;
  return (v.inventory_quantity ?? 0) > 0;
}

/** At or below this many left, the product page says so. Only for variants with real stock tracking. */
const LOW_STOCK = 3;

/** Units left when stock is low, otherwise null. */
export function lowStock(v: Variant) {
  if (!v.manage_inventory || v.allow_backorder) return null;
  const left = v.inventory_quantity ?? 0;
  return left > 0 && left <= LOW_STOCK ? left : null;
}

/** Lowest current price and whether variants differ in price ("From EGP …"). */
export function priceRange(product: Product) {
  const prices = product.variants.map(variantPrice).filter((p): p is number => p != null);
  if (!prices.length) return null;
  const min = Math.min(...prices);
  return { min, varies: Math.max(...prices) !== min };
}

export function colourValues(product: Product) {
  const opt = product.options.find((o) => isColourOption(o.title));
  return opt?.values ?? [];
}

export function productImage(product: Product) {
  return product.thumbnail ?? product.images[0]?.url ?? null;
}

export function isSoldOut(product: Product) {
  return product.variants.length > 0 && !product.variants.some(inStock);
}
