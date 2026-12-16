import type { Metadata } from "next";
import { TextPage } from "@/components/store/policy-page";
import { CONTACT, hasContact } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const links = [
    CONTACT.whatsapp && { label: "WhatsApp", href: `https://wa.me/${CONTACT.whatsapp}` },
    CONTACT.email && { label: CONTACT.email, href: `mailto:${CONTACT.email}` },
    CONTACT.instagram && { label: "Instagram", href: CONTACT.instagram },
    CONTACT.facebook && { label: "Facebook", href: CONTACT.facebook },
    CONTACT.tiktok && { label: "TikTok", href: CONTACT.tiktok },
  ].filter((l) => !!l);

  return (
    <TextPage title="Contact">
      {hasContact ? (
        <>
          <p>Questions about a size, an order or a return? If it’s about an order, include your order number.</p>
          <ul className="!list-none !pl-0">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-block py-1.5 hover:text-cherry">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>Our contact details will be here soon.</p>
      )}
    </TextPage>
  );
}
