import type { MetadataRoute } from "next";
import { listCategories, listProducts } from "@/lib/medusa/catalog";
import { DRAFT_PATHS, hasContact, POLICIES_CONFIRMED } from "@/lib/site";
import { isStoreOpen } from "@/lib/store-status";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["/"];
  if (await isStoreOpen()) {
    const [categories, products] = await Promise.all([listCategories(), listProducts()]);
    paths.push(
      "/shop",
      "/size-guide",
      "/delivery",
      ...(hasContact ? ["/contact"] : []),
      ...(POLICIES_CONFIRMED ? DRAFT_PATHS : []),
      ...categories.map((c) => `/shop/${c.handle}`),
      ...products.filter((p) => !p.metadata?.demo).map((p) => `/products/${p.handle}`),
    );
  }
  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}
