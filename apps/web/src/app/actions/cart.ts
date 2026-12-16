"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { z } from "zod";
import { getRegion } from "@/lib/medusa/catalog";
import { CART_COOKIE, CART_FIELDS, getCart } from "@/lib/medusa/cart";
import { MedusaError, medusa } from "@/lib/medusa/client";
import type { Cart } from "@/lib/medusa/types";

export type AddToCartState =
  | { status: "idle" }
  | { status: "added"; at: number }
  | { status: "error"; message: string };

const MAX_QTY = 10;

async function getOrCreateCartId() {
  const existing = await getCart();
  if (existing) return existing.id;
  const region = await getRegion();
  const { cart } = await medusa<{ cart: Cart }>("/store/carts", {
    method: "POST",
    body: { region_id: region.id },
    query: { fields: "id" },
  });
  (await cookies()).set(CART_COOKIE, cart.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return cart.id;
}

function friendly(err: unknown) {
  if (err instanceof MedusaError && /inventory|stock/i.test(err.message)) {
    return "Sorry, there isn't enough stock of that size and colour.";
  }
  console.error("[cart]", err);
  return "Something went wrong. Please try again.";
}

const addSchema = z.object({
  variantId: z.string().startsWith("variant_"),
  quantity: z.coerce.number().int().min(1).max(MAX_QTY).default(1),
});

export async function addToCart(_prev: AddToCartState, formData: FormData): Promise<AddToCartState> {
  const parsed = addSchema.safeParse({
    variantId: formData.get("variantId"),
    quantity: formData.get("quantity") ?? undefined,
  });
  if (!parsed.success) return { status: "error", message: "Please choose a colour and size." };

  try {
    const cartId = await getOrCreateCartId();
    await medusa(`/store/carts/${cartId}/line-items`, {
      method: "POST",
      body: { variant_id: parsed.data.variantId, quantity: parsed.data.quantity },
      query: { fields: "id" },
    });
  } catch (err) {
    return { status: "error", message: friendly(err) };
  }
  refresh();
  return { status: "added", at: Date.now() };
}

const lineSchema = z.object({
  lineId: z.string().min(1),
  quantity: z.coerce.number().int().min(0).max(MAX_QTY),
});

/** Sets a line's quantity; 0 removes it. Returns a message if it couldn't. */
export async function updateLine(_prev: string | null, formData: FormData): Promise<string | null> {
  const parsed = lineSchema.safeParse({
    lineId: formData.get("lineId"),
    quantity: formData.get("quantity"),
  });
  const cart = await getCart();
  if (!parsed.success || !cart) return null;
  const { lineId, quantity } = parsed.data;
  if (!cart.items.some((i) => i.id === lineId)) return null;

  try {
    if (quantity === 0) {
      await medusa(`/store/carts/${cart.id}/line-items/${lineId}`, { method: "DELETE" });
    } else {
      await medusa(`/store/carts/${cart.id}/line-items/${lineId}`, {
        method: "POST",
        body: { quantity },
        query: { fields: CART_FIELDS },
      });
    }
  } catch (err) {
    return friendly(err);
  }
  refresh();
  return null;
}
