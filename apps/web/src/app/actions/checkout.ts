"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { governorateName, normaliseMobile } from "@/lib/egypt";
import { CART_COOKIE, CART_FIELDS, getCart, ORDER_COOKIE } from "@/lib/medusa/cart";
import { MedusaError, medusa } from "@/lib/medusa/client";
import type { Cart, ShippingOption } from "@/lib/medusa/types";
import { checkoutStatus } from "@/lib/store-status";

/** Medusa's manual payment provider, used as Cash on Delivery. */
const COD = "pp_system_default";

export type Quote = { itemTotal: number; shipping: number; total: number; days: string | null };

type Address = {
  first_name?: string;
  last_name?: string;
  phone?: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  province: string;
};

/** Saves the address and selects that governorate's delivery option. Medusa decides the fee. */
async function applyDelivery(cartId: string, address: Address, email?: string): Promise<Quote> {
  const full = { ...address, country_code: "eg" };
  await medusa(`/store/carts/${cartId}`, {
    method: "POST",
    body: { shipping_address: full, billing_address: full, ...(email ? { email } : {}) },
    query: { fields: "id" },
  });
  const { shipping_options } = await medusa<{ shipping_options: ShippingOption[] }>("/store/shipping-options", {
    query: { cart_id: cartId },
  });
  const option = [...shipping_options].sort((a, b) => a.amount - b.amount)[0];
  if (!option) throw new Error(`No delivery option for ${address.province}`);
  const { cart } = await medusa<{ cart: Cart }>(`/store/carts/${cartId}/shipping-methods`, {
    method: "POST",
    body: { option_id: option.id },
    query: { fields: CART_FIELDS },
  });
  return {
    itemTotal: cart.item_total,
    shipping: cart.shipping_total,
    total: cart.total,
    days: option.type?.description ?? null,
  };
}

/** Delivery fee and total for a governorate, shown as soon as it's picked. */
export async function quoteDelivery(province: string): Promise<Quote | null> {
  if (typeof province !== "string" || !governorateName(province)) return null;
  try {
    const cart = await getCart();
    if (!cart?.items.length || (await checkoutStatus(cart.items)) !== "open") return null;
    return await applyDelivery(cart.id, { province });
  } catch (err) {
    console.error("[checkout] quote", err);
    return null;
  }
}

export type CheckoutState = {
  message?: string;
  fields?: Partial<Record<string, string>>;
  /** Set when the total changed since the customer last saw it. */
  quote?: Quote;
};

const schema = z.object({
  name: z.string().trim().min(3, "Please enter your full name.").max(80),
  phone: z
    .string()
    .max(30)
    .transform((v, ctx) => {
      const mobile = normaliseMobile(v);
      if (!mobile) ctx.addIssue({ code: "custom", message: "Please enter a valid Egyptian mobile number." });
      return mobile ?? "";
    }),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("Please check your email address.")]),
  province: z.string().refine((v) => !!governorateName(v), "Please choose your governorate."),
  city: z.string().trim().min(2, "Please enter your city or area.").max(80),
  address: z.string().trim().min(8, "Please enter your street, building and apartment.").max(200),
  note: z.string().trim().max(200),
});

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  // Honeypot: bots fill hidden fields, people don't.
  if (formData.get("company")) return { message: "Something went wrong. Please try again." };

  const text = (key: string) => String(formData.get(key) ?? "");
  const parsed = schema.safeParse({
    name: text("name"),
    phone: text("phone"),
    email: text("email").trim(),
    province: text("province"),
    city: text("city"),
    address: text("address"),
    note: text("note"),
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { message: "Please check the highlighted fields.", fields };
  }
  const d = parsed.data;

  let orderId: string;
  try {
    const cart = await getCart();
    if (!cart?.items.length) return { message: "Your bag is empty." };
    if ((await checkoutStatus(cart.items)) !== "open") return { message: "Orders aren't open yet." };

    const [first, ...rest] = d.name.split(/\s+/);
    const quote = await applyDelivery(
      cart.id,
      {
        first_name: first,
        last_name: rest.join(" "),
        phone: d.phone,
        address_1: d.address,
        address_2: d.note,
        // The dashboard shows the province only as a code, so keep the name readable here.
        city: `${d.city}, ${governorateName(d.province)}`,
        province: d.province,
      },
      d.email || undefined,
    );
    // Never charge a total the customer hasn't seen (e.g. a price changed meanwhile).
    if (Math.round(quote.total) !== Math.round(Number(formData.get("seenTotal")))) {
      refresh(); // the order summary is out of date too
      return { message: "The total has been updated. Please check it and confirm again.", quote };
    }

    const { payment_collection } = await medusa<{ payment_collection: { id: string } }>("/store/payment-collections", {
      method: "POST",
      body: { cart_id: cart.id },
    });
    await medusa(`/store/payment-collections/${payment_collection.id}/payment-sessions`, {
      method: "POST",
      body: { provider_id: COD },
    });
    const result = await medusa<
      { type: "order"; order: { id: string } } | { type: "cart"; error: { message: string } | string }
    >(`/store/carts/${cart.id}/complete`, { method: "POST" });
    if (result.type !== "order") {
      const reason = typeof result.error === "string" ? result.error : result.error?.message;
      throw new Error(reason || "Cart could not be completed");
    }
    orderId = result.order.id;
  } catch (err) {
    console.error("[checkout] order failed", err instanceof MedusaError ? `${err.status} ${err.message}` : err);
    if (err instanceof Error && /inventory|stock/i.test(err.message)) {
      return { message: "Sorry, something in your bag has just sold out. Please review your bag and try again." };
    }
    return { message: "We couldn't place your order. Nothing was charged — please try again." };
  }

  const jar = await cookies();
  jar.delete(CART_COOKIE);
  jar.set(ORDER_COOKIE, orderId, {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect("/order-confirmed");
}
