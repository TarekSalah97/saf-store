import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { medusa } from "./client";
import type { Category, Collection, Product, Region } from "./types";

/*
 * Catalogue reads are cached in memory on the server for a few minutes, so a change in the
 * dashboard (price, stock, new product) shows up on the site within ~5 minutes.
 *
 * Callers must run at request time (after `await connection()`): the backend isn't reachable
 * while the Docker image is built, so nothing from Medusa may end up in the build-time shell.
 * Errors are thrown, never cached.
 */

const PRODUCT_FIELDS = [
  "*variants.calculated_price",
  "+variants.inventory_quantity",
  "*variants.options",
  "*options.values",
  "*images",
  "*categories",
  "*collection",
  "+metadata",
].join(",");

/** The store has one region (Egypt, EGP). */
export async function getRegion(): Promise<Region> {
  "use cache";
  cacheLife("hours");
  cacheTag("regions");
  const { regions } = await medusa<{ regions: Region[] }>("/store/regions");
  const region = regions.find((r) => r.currency_code === "egp") ?? regions[0];
  if (!region) throw new Error("No region configured in Medusa — run the seed.");
  return region;
}

export async function listProducts(
  filter: { categoryId?: string; collectionId?: string; limit?: number } = {},
): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const region = await getRegion();
  const { products } = await medusa<{ products: Product[] }>("/store/products", {
    query: {
      region_id: region.id,
      fields: PRODUCT_FIELDS,
      limit: filter.limit ?? 100,
      order: "-created_at",
      category_id: filter.categoryId ? [filter.categoryId] : undefined,
      collection_id: filter.collectionId ? [filter.collectionId] : undefined,
    },
  });
  return products;
}

export async function getProduct(handle: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product:${handle}`);
  const region = await getRegion();
  const { products } = await medusa<{ products: Product[] }>("/store/products", {
    query: { handle, region_id: region.id, fields: PRODUCT_FIELDS, limit: 1 },
  });
  return products[0] ?? null;
}

export async function listCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");
  const { product_categories } = await medusa<{ product_categories: Category[] }>(
    "/store/product-categories",
    { query: { fields: "id,name,handle,description", limit: 50 } },
  );
  return product_categories;
}

export async function getCategory(handle: string): Promise<Category | null> {
  const categories = await listCategories();
  return categories.find((c) => c.handle === handle) ?? null;
}

export async function getCollection(handle: string): Promise<Collection | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const { collections } = await medusa<{ collections: Collection[] }>("/store/collections", {
    query: { handle, fields: "id,title,handle", limit: 1 },
  });
  return collections[0] ?? null;
}
