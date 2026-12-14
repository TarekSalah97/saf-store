import type { Metadata } from "next";
import { StoreShell } from "@/components/store/shell";

export const metadata: Metadata = {
  // Pre-launch preview: keep shop pages out of search results.
  // LAUNCH: remove this line (Phase 4 — SEO) when STORE_OPEN is set to true.
  robots: { index: false, follow: false },
};

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return <StoreShell>{children}</StoreShell>;
}
