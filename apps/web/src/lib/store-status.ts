import "server-only";
import { connection } from "next/server";

/**
 * Launch switch. Until STORE_OPEN=true (deploy/.env), the home page stays the
 * coming-soon + waitlist page and the shop pages are only a hidden preview
 * (reachable by URL, not linked, not indexed).
 *
 * Read at request time, so flipping it needs only `docker compose up -d web`, no rebuild.
 */
export async function isStoreOpen() {
  await connection();
  return process.env.STORE_OPEN === "true";
}

/** Sample products (see demo-products.ts) have SKUs starting with this; they must never be sold. */
const DEMO_SKU = "DEMO-";

/**
 * Whether this bag can be checked out.
 * CHECKOUT_TEST=true lets the owner place test orders before launch, samples included.
 */
export async function checkoutStatus(
  items: { variant_sku?: string | null }[],
): Promise<"open" | "closed" | "samples"> {
  const open = await isStoreOpen();
  if (process.env.CHECKOUT_TEST === "true") return "open";
  if (!open) return "closed";
  return items.some((i) => i.variant_sku?.startsWith(DEMO_SKU)) ? "samples" : "open";
}
