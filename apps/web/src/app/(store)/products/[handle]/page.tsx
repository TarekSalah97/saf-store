import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductPurchase } from "@/components/store/product-purchase";
import { getProduct } from "@/lib/medusa/catalog";
import { DELIVERY_FROM, formatPrice, FREE_SHIPPING_THRESHOLD, productImage } from "@/lib/shop";

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const product = await getProduct((await params).handle);
  if (!product) return {};
  const image = productImage(product);
  return {
    title: product.title,
    description: product.subtitle || product.description?.slice(0, 160) || undefined,
    openGraph: image ? { images: [image] } : undefined,
  };
}

function Details({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-ice py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
        {title}
        <span aria-hidden="true" className="text-cherry transition group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="mt-3 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

async function ProductView({ params }: Pick<PageProps<"/products/[handle]">, "params">) {
  const product = await getProduct((await params).handle);
  if (!product) notFound();
  const category = product.categories?.[0];
  // Optional per-product size notes, set in the dashboard as metadata `size_chart`.
  const sizeNotes = typeof product.metadata?.size_chart === "string" ? product.metadata.size_chart : null;

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-3 text-sm text-chocolate/70 sm:mb-6 [&_a]:inline-block [&_a]:py-2">
        <Link href="/shop" className="hover:text-cherry">
          Shop
        </Link>
        {category && (
          <>
            {" / "}
            <Link href={`/shop/${category.handle}`} className="hover:text-cherry">
              {category.name}
            </Link>
          </>
        )}
      </nav>

      <ProductPurchase product={product} />

      <div className="mt-8 md:mt-10 md:ml-auto md:w-1/2 md:pl-6">
        {product.description && (
          <Details title="Description" open>
            <p className="whitespace-pre-line">{product.description}</p>
          </Details>
        )}
        {(product.material || sizeNotes) && (
          <Details title="Fit & fabric">
            {product.material && <p>Fabric: {product.material}</p>}
            {sizeNotes && <p className="mt-2 whitespace-pre-line">{sizeNotes}</p>}
            <p className="mt-2">
              <Link href="/size-guide" className="underline underline-offset-4 hover:text-cherry">
                Full size guide
              </Link>
            </p>
          </Details>
        )}
        <Details title="Delivery & payment">
          <ul className="list-disc space-y-1 pl-5">
            <li>Cash on delivery — pay when your order arrives.</li>
            <li>Delivery to all 27 governorates from {formatPrice(DELIVERY_FROM)}, depending on your governorate.</li>
            <li>Free delivery on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}.</li>
          </ul>
        </Details>
      </div>
    </>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-12" aria-hidden="true">
      <div className="aspect-[4/5] animate-pulse rounded-3xl bg-ice" />
      <div className="space-y-4 md:pt-4">
        <div className="h-10 w-3/4 animate-pulse rounded bg-ice" />
        <div className="h-6 w-1/4 animate-pulse rounded bg-ice" />
        <div className="h-12 w-full animate-pulse rounded-full bg-ice" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[handle]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-12">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductView params={params} />
      </Suspense>
    </div>
  );
}
