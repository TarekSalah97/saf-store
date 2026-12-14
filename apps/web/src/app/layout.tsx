import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "SAF — Everyday just got elevated", template: "%s · SAF" },
  description:
    "Soft, considered knitwear for Egyptian women who move through a full day. Cash on delivery across Egypt, free delivery over EGP 2,000.",
  openGraph: { type: "website", siteName: "SAF", locale: "en_EG" },
};

export const viewport: Viewport = { themeColor: "#8e1826" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
