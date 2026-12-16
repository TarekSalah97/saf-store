import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderLines } from "@/components/store/order-lines";
import { ORDER_COOKIE } from "@/lib/medusa/cart";
import { medusa } from "@/lib/medusa/client";
import type { Order } from "@/lib/medusa/types";
import { formatPrice } from "@/lib/shop";

export const metadata: Metadata = { title: "Order confirmed" };

const FIELDS = "id,display_id,email,item_total,shipping_total,total,*items,*shipping_address";

async function Confirmation() {
  // The id comes from an httpOnly cookie, so order details never appear in a shareable URL.
  const id = (await cookies()).get(ORDER_COOKIE)?.value;
  if (!id) redirect("/shop");
  const { order } = await medusa<{ order: Order }>(`/store/orders/${id}`, { query: { fields: FIELDS } });
  const to = order.shipping_address;

  return (
    <>
      <div className="text-center">
        <p className="text-sm tracking-widest uppercase">Order #{order.display_id}</p>
        <h1 className="mt-2 text-3xl font-bold text-cherry sm:text-4xl">Thank you, {to?.first_name}.</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed">
          Your order is in. Please have <strong>{formatPrice(order.total)}</strong> ready in cash when it arrives.
        </p>
      </div>

      <div className="mt-8 space-y-5 rounded-3xl bg-ice p-5 sm:p-8">
        <OrderLines items={order.items} />
        <dl className="space-y-2 border-t border-chocolate/20 pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.item_total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{order.shipping_total ? formatPrice(order.shipping_total) : "Free"}</dd>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <dt>Total, cash on delivery</dt>
            <dd className="whitespace-nowrap">{formatPrice(order.total)}</dd>
          </div>
        </dl>
        {to && (
          <div className="border-t border-chocolate/20 pt-4 text-sm leading-relaxed">
            <h2 className="font-bold">Delivering to</h2>
            <p>
              {to.first_name} {to.last_name}
              <br />
              {to.address_1}
              <br />
              {to.city}
              <br />
              <span dir="ltr">{to.phone}</span>
            </p>
            {to.address_2 && <p className="mt-1">Note: {to.address_2}</p>}
          </div>
        )}
      </div>

      <div className="mt-8 text-center">
        <Link
          href="/shop"
          className="inline-block rounded-full bg-cherry px-7 py-3 font-bold tracking-wider text-white uppercase hover:bg-chocolate"
        >
          Keep shopping
        </Link>
      </div>
    </>
  );
}

export default function OrderConfirmedPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-ice" />}>
        <Confirmation />
      </Suspense>
    </div>
  );
}
