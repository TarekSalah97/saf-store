import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { cartCount, getCart } from "@/lib/medusa/cart";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/shop";

const nav = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop/tops", label: "Tops" },
  { href: "/shop/cardigans", label: "Cardigans" },
  { href: "/shop/sets", label: "Sets" },
  { href: "/size-guide", label: "Size guide" },
] as const;

async function CartCount() {
  let count = 0;
  try {
    count = cartCount(await getCart());
  } catch {
    // Backend unreachable: show the bag without a count rather than failing the page.
  }
  if (!count) return null;
  return (
    <span className="absolute -top-1.5 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-cherry px-1 text-[11px] leading-none font-bold text-white">
      {count}
    </span>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z" strokeLinejoin="round" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" strokeLinecap="round" />
    </svg>
  );
}

export function StoreHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur">
      <div className="bg-chocolate px-4 py-2 text-center text-[11px] tracking-widest text-white uppercase sm:text-xs">
        Cash on delivery · Free delivery over {formatPrice(FREE_SHIPPING_THRESHOLD)}
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="SAF home" className="shrink-0">
          <Logo compact priority className="w-20 sm:w-24" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-cherry">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/cart" className="relative p-1 hover:text-cherry" aria-label="Shopping bag">
          <BagIcon />
          <Suspense fallback={null}>
            <CartCount />
          </Suspense>
        </Link>
      </div>
      {/* Mobile: the same links as a scrollable row */}
      <nav
        aria-label="Main mobile"
        className="flex gap-5 overflow-x-auto border-t border-ice px-4 py-2.5 text-sm whitespace-nowrap md:hidden"
      >
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className="hover:text-cherry">
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="stripes-light h-1.5" aria-hidden="true" />
    </header>
  );
}
