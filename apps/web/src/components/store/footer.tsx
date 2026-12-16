import Link from "next/link";
import { Logo } from "@/components/logo";
import { WaitlistForm } from "@/components/waitlist-form";
import { CONTACT, hasContact, POLICIES_CONFIRMED } from "@/lib/site";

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
      { href: "/delivery", label: "Delivery & payment" },
      ...(POLICIES_CONFIRMED
        ? [
            { href: "/returns", label: "Returns & exchanges" },
            { href: "/privacy", label: "Privacy" },
            { href: "/terms", label: "Terms" },
          ]
        : []),
      ...(hasContact ? [{ href: "/contact", label: "Contact" }] : []),
    ],
  },
];

const social = [
  { href: CONTACT.instagram, label: "Instagram" },
  { href: CONTACT.facebook, label: "Facebook" },
  { href: CONTACT.tiktok, label: "TikTok" },
  { href: CONTACT.whatsapp && `https://wa.me/${CONTACT.whatsapp}`, label: "WhatsApp" },
].filter((s) => s.href);

export function StoreFooter() {
  return (
    <footer className="mt-auto">
      <div className="stripes-dark h-3" aria-hidden="true" />
      <div className="bg-chocolate text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr_1.5fr] sm:gap-10 sm:px-6 sm:py-12">
          <div className="col-span-2 md:col-span-1">
            <Logo variant="dark" className="w-36 sm:w-40" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">
              Soft, considered knitwear for women who move through a full day. Made in Egypt.
            </p>
            {social.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-x-5 text-sm">
                {social.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className="inline-block py-1.5 underline underline-offset-4 hover:text-ice">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs tracking-widest text-white/60 uppercase">{col.title}</h2>
              <ul className="mt-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-block py-1.5 hover:text-ice hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 md:col-span-1">
            <h2 className="text-xs tracking-widest text-white/60 uppercase">New drops first</h2>
            <p className="mt-3 mb-4 text-sm leading-relaxed">We’ll email you when new pieces arrive.</p>
            <WaitlistForm source="footer" compact />
          </div>
        </div>
        <div className="border-t border-white/15 px-4 py-5 text-center text-xs tracking-wider text-white/70">
          © SAF · Alexandria, Egypt · All prices in EGP
        </div>
      </div>
    </footer>
  );
}
