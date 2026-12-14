import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { updateLine } from "@/app/actions/cart";
import { ProductImage } from "@/components/store/product-image";
import { cartCount, getCart } from "@/lib/medusa/cart";
import type { LineItem } from "@/lib/medusa/types";
import { DELIVERY_FROM, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/shop";

export const metadata: Metadata = { title: "Your bag" };

function QtyButton({ line, quantity, label, children }: { line: LineItem; quantity: number; label: string; children: React.ReactNode }) {
  return (
    <form action={updateLine}>
      <input type="hidden" name="lineId" value={line.id} />
      <input type="hidden" name="quantity" value={quantity} />
      <button
        type="submit"
        aria-label={label}
        disabled={quantity > 10}
        className="grid h-10 w-10 place-items-center rounded-full text-lg hover:bg-ice disabled:opacity-30"
      >
        {children}
      </button>
    </form>
  );
}

function Line({ line }: { line: LineItem }) {
  const href = line.product_handle ? `/products/${line.product_handle}` : "/shop";
  return (
    <li className="flex gap-3 border-b border-ice py-5 sm:gap-4">
      <Link href={href} className="w-24 shrink-0 overflow-hidden rounded-xl sm:w-28">
        <ProductImage src={line.thumbnail} alt={line.product_title ?? line.title} className="aspect-[4/5]" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-3">
          <div>
            <Link href={href} className="font-bold hover:text-cherry">
              {line.product_title ?? line.title}
            </Link>
            {line.variant_title && <p className="mt-0.5 text-sm text-chocolate/75">{line.variant_title}</p>}
          </div>
          <p className="whitespace-nowrap sm:text-right">{formatPrice(line.unit_price * line.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center rounded-full border-[1.5px] border-chocolate">
            <QtyButton line={line} quantity={line.quantity - 1} label="Decrease quantity">
              −
            </QtyButton>
            <span className="w-6 text-center text-sm" aria-label="Quantity">
              {line.quantity}
            </span>
            <QtyButton line={line} quantity={line.quantity + 1} label="Increase quantity">
              +
            </QtyButton>
          </div>
          <form action={updateLine}>
            <input type="hidden" name="lineId" value={line.id} />
            <input type="hidden" name="quantity" value="0" />
            <button type="submit" className="py-2.5 pl-3 text-sm underline underline-offset-4 hover:text-cherry">
              Remove
            </button>
          </form>
        </div>
      </div>
    </li>
  );
}

async function CartContents() {
  const cart = await getCart();
  const items = [...(cart?.items ?? [])].sort((a, b) => a.id.localeCompare(b.id));

  if (!cart || !items.length) {
    return (
      <div className="rounded-3xl bg-ice px-6 py-14 text-center">
        <p className="text-lg">Your bag is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-cherry px-7 py-3 font-bold tracking-wider text-white uppercase hover:bg-chocolate"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  const count = cartCount(cart);
  const subtotal = cart.item_total;
  const toFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <ul className="border-t border-ice">
        {items.map((line) => (
          <Line key={line.id} line={line} />
        ))}
      </ul>

      <aside className="h-fit space-y-5 rounded-3xl bg-ice p-5 sm:p-6 lg:sticky lg:top-24">
        <div>
          <p className="text-sm">
            {toFree > 0 ? (
              <>
                You’re <strong>{formatPrice(toFree)}</strong> away from free delivery.
              </>
            ) : (
              <strong>You’ve unlocked free delivery.</strong>
            )}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white" aria-hidden="true">
            <div className="h-full rounded-full bg-cherry" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>
              Subtotal ({count} {count === 1 ? "item" : "items"})
            </dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{toFree > 0 ? `From ${formatPrice(DELIVERY_FROM)}` : "Free"}</dd>
          </div>
        </dl>
        <p className="text-xs text-chocolate/75">
          Delivery depends on your governorate and is calculated at checkout.
        </p>

        {/* Phase 3: checkout (cash on delivery, Paymob). */}
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-full bg-cherry px-6 py-4 font-bold tracking-wider text-white uppercase opacity-50"
        >
          Checkout — coming soon
        </button>
        <p className="text-center text-xs">Pay cash on delivery · No card needed</p>
      </aside>
    </div>
  );
}

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="mb-8 text-3xl font-bold text-cherry sm:text-4xl">Your bag</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-ice" />}>
        <CartContents />
      </Suspense>
    </div>
  );
}
