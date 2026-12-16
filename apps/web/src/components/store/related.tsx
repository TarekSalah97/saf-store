import { listProducts } from "@/lib/medusa/catalog";
import type { Product } from "@/lib/medusa/types";
import { isSoldOut } from "@/lib/shop";
import { ProductCard } from "./product-card";

/** Up to four available pieces: other categories first, so the suggestions complete an outfit. */
export async function RelatedProducts({ product }: { product: Product }) {
  const own = new Set(product.categories?.map((c) => c.id));
  const sameCategory = (p: Product) => (p.categories?.some((c) => own.has(c.id)) ? 1 : 0);
  const picks = (await listProducts())
    .filter((p) => p.id !== product.id && !isSoldOut(p))
    .sort((a, b) => sameCategory(a) - sameCategory(b))
    .slice(0, 4);
  if (!picks.length) return null;
  return (
    <section className="mt-14 sm:mt-20">
      <h2 className="mb-6 text-2xl font-bold">Wear it with</h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 lg:grid-cols-4">
        {picks.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
