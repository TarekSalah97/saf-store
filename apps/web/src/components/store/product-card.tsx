import Link from "next/link";
import type { Product } from "@/lib/medusa/types";
import { colourValues, formatPrice, isSoldOut, priceRange, productImage, swatchFor } from "@/lib/shop";
import { ProductImage } from "./product-image";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const price = priceRange(product);
  const colours = colourValues(product);
  const soldOut = isSoldOut(product);

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl">
        <ProductImage
          src={productImage(product)}
          alt={product.title}
          priority={priority}
          className="aspect-[4/5] transition duration-500 group-hover:scale-[1.03]"
        />
        {soldOut && (
          <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-[11px] tracking-widest uppercase">
            Sold out
          </span>
        )}
      </div>
      <div className="mt-2.5 flex flex-col gap-1.5 sm:mt-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div>
          <h3 className="text-sm leading-snug font-bold group-hover:text-cherry sm:text-base">{product.title}</h3>
          {price && (
            <p className="mt-0.5 text-sm">
              {price.varies && "From "}
              {formatPrice(price.min)}
            </p>
          )}
        </div>
        {colours.length > 1 && (
          <ul className="flex shrink-0 gap-1 sm:mt-1" aria-label={`${colours.length} colours`}>
            {colours.map((c) => (
              <li
                key={c.id}
                title={c.value}
                className="h-3.5 w-3.5 rounded-full border border-chocolate/30"
                style={{ background: swatchFor(c.value, c.metadata) }}
              />
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 2} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-ice" />
          <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-ice" />
          <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-ice" />
        </li>
      ))}
    </ul>
  );
}
