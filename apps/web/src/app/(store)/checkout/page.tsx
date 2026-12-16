import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/store/checkout-form";
import { OrderLines } from "@/components/store/order-lines";
import { getCart } from "@/lib/medusa/cart";
import { checkoutStatus } from "@/lib/store-status";

export const metadata: Metadata = { title: "Checkout" };

async function Checkout() {
  const cart = await getCart();
  if (!cart?.items.length || (await checkoutStatus(cart.items)) !== "open") redirect("/cart");
  return (
    <CheckoutForm itemTotal={cart.item_total}>
      <OrderLines items={cart.items} />
    </CheckoutForm>
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
      <Link href="/cart" className="inline-block py-2 text-sm underline underline-offset-4 hover:text-cherry">
        ← Back to your bag
      </Link>
      <h1 className="mt-2 mb-8 text-3xl font-bold text-cherry sm:text-4xl">Checkout</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-ice" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}
