"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Menu button + full-width panel for small screens (the desktop nav is hidden below md). */
export function MobileMenu({ items }: { items: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close on navigation and on Escape.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="grid h-11 w-11 place-items-center rounded-full hover:text-cherry"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <>
          {/* Dims the page below the header */}
          <div
            className="absolute inset-x-0 top-full z-20 h-[100svh] bg-chocolate/30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-menu"
            aria-label="Main mobile"
            className="absolute inset-x-0 top-full z-30 border-t border-ice bg-white shadow-lg"
          >
            <ul className="px-4 py-2">
              {items.map((item) => (
                <li key={item.href} className="border-b border-ice last:border-0">
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="flex items-center justify-between py-4 text-lg aria-[current=page]:font-bold aria-[current=page]:text-cherry"
                  >
                    {item.label}
                    <span aria-hidden="true" className="text-cherry">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="stripes-light h-1.5" aria-hidden="true" />
          </nav>
        </>
      )}
    </div>
  );
}
