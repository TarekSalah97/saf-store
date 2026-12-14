import Link from "next/link";
import { Logo } from "@/components/logo";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "Shop all" },
      { href: "/shop/tops", label: "Tops" },
      { href: "/shop/cardigans", label: "Cardigans" },
      { href: "/shop/sets", label: "Sets" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/size-guide", label: "Size guide" },
      { href: "/cart", label: "Your bag" },
    ],
  },
];

export function StoreFooter() {
  return (
    <footer className="mt-auto">
      <div className="stripes-dark h-3" aria-hidden="true" />
      <div className="bg-chocolate text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-[1.5fr_1fr_1fr] sm:px-6">
          <div>
            <Logo variant="dark" className="w-40" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">
              Soft, considered knitwear for women who move through a full day. Made in Egypt.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs tracking-widest text-white/60 uppercase">{col.title}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-ice hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/15 px-4 py-5 text-center text-xs tracking-wider text-white/70">
          © SAF · Alexandria, Egypt · All prices in EGP
        </div>
      </div>
    </footer>
  );
}
