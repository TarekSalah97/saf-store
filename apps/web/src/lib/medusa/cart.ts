import "server-only";
import { cookies } from "next/headers";
import { MedusaError, medusa } from "./client";
import type { Cart } from "./types";

export const CART_COOKIE = "saf_cart";
/** Id of the visitor's last order, so the confirmation page survives a refresh. */
export const ORDER_COOKIE = "saf_order";

const CART_FIELDS = "completed_at,*items,item_total,total,tax_total,shipping_total,currency_code";

/** The visitor's cart, or null. Request-time only (reads a cookie); never cached. */
export async function getCart(): Promise<Cart | null> {
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id) return null;
  try {
    const { cart } = await medusa<{ cart: Cart }>(`/store/carts/${id}`, {
      query: { fields: CART_FIELDS },
    });
    // Medusa still returns a cart after it became an order; a new one is created on the next add.
    return cart.completed_at ? null : cart;
  } catch (err) {
    // Deleted cart: treat as empty.
    if (err instanceof MedusaError && err.status === 404) return null;
    throw err;
  }
}

export function cartCount(cart: Cart | null) {
  return cart?.items.reduce((n, item) => n + item.quantity, 0) ?? 0;
}

export { CART_FIELDS };
