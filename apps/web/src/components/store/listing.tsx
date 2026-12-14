import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listCategories, listProducts } from "@/lib/medusa/catalog";
import { ProductGrid, ProductGridSkeleton } from "./product-card";

async function CategoryChips({ active }: { active?: string }) {
  await connection();
  const categories = await listCategories();
  const chips = [{ handle: undefined, name: "All" }, ...categories];
  return (
    <nav aria-label="Categories" className="flex flex-wrap gap-2">
      {chips.map((c) => {
        const isActive = c.handle === active;
        return (
          <Link
            key={c.handle ?? "all"}
            href={c.handle ? `/shop/${c.handle}` : "/shop"}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-full border-[1.5px] px-4 py-2 text-sm transition ${
              isActive ? "border-cherry bg-cherry text-white" : "border-chocolate hover:border-cherry hover:text-cherry"
            }`}
          >
            {c.name}
          </Link>
        );
      })}
    </nav>
  );
}

type Filter = { categoryId?: string; collectionId?: string };

async function Products({ filter }: { filter: Filter }) {
  await connection();
  const products = await listProducts(filter);
  if (!products.length) {
    return (
      <p className="rounded-2xl bg-ice p-8 text-center">
        Nothing here yet — new pieces are on their way.{" "}
        <Link href="/shop" className="underline underline-offset-4">
          See everything
        </Link>
      </p>
    );
  }
  return (
    <>
      <p className="mb-6 text-sm text-chocolate/70">
        {products.length} {products.length === 1 ? "piece" : "pieces"}
      </p>
      <ProductGrid products={products} />
    </>
  );
}

/** Product listing used by /shop, /shop/[category] and /collections/[handle]. */
export function Listing({
  heading,
  activeCategory,
  filter,
}: {
  heading: React.ReactNode;
  activeCategory?: string;
  filter: Filter;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
      <div className="mb-6 space-y-5 sm:mb-8">
        {heading}
        <Suspense fallback={<div className="h-9" />}>
          <CategoryChips active={activeCategory} />
        </Suspense>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Products filter={filter} />
      </Suspense>
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 h-10 w-48 animate-pulse rounded bg-ice" />
      <ProductGridSkeleton />
    </div>
  );
}
