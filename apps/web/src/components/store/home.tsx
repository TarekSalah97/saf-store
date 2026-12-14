import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { getCollection, listCategories, listProducts } from "@/lib/medusa/catalog";
import { DELIVERY_FROM, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/shop";
import { ProductGrid, ProductGridSkeleton } from "./product-card";

const FEATURED_COLLECTION = "first-drop";

const promises = [
  { title: "Cash on delivery", body: "Pay when your order arrives. No card needed." },
  { title: "All of Egypt", body: `Delivery to all 27 governorates, from ${formatPrice(DELIVERY_FROM)}.` },
  { title: "Free delivery", body: `On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}.` },
];

const pillars = [
  { n: "01", title: "Comfort first", body: "Soft yarns, easy shapes, nothing that fights the body." },
  { n: "02", title: "Considered", body: "Clean necklines, balanced proportions, one signature detail." },
  { n: "03", title: "Made to repeat", body: "Core styles return in new colours, so a wardrobe builds slowly." },
];

async function Featured() {
  await connection();
  const collection = await getCollection(FEATURED_COLLECTION);
  let products = collection ? await listProducts({ collectionId: collection.id, limit: 6 }) : [];
  if (!products.length) products = await listProducts({ limit: 6 });
  if (!products.length) {
    return <p className="rounded-2xl bg-ice p-8 text-center">New pieces are on their way. Check back soon.</p>;
  }
  return <ProductGrid products={products} />;
}

/** Tile images in public/categories/, by category handle (sketches from the SS27 line sheet). */
const CATEGORY_IMAGES: Record<string, string> = {
  tops: "/categories/tops.webp",
  cardigans: "/categories/cardigans.webp",
  sets: "/categories/sets.webp",
};

async function CategoryTiles() {
  await connection();
  const categories = await listCategories();
  if (!categories.length) return null;
  return (
    <ul className="grid grid-cols-3 gap-2 sm:gap-5">
      {categories.map((c, i) => {
        const image = CATEGORY_IMAGES[c.handle];
        return (
          <li key={c.id}>
            <Link href={`/shop/${c.handle}`} className="group block overflow-hidden rounded-2xl">
              <div className="relative aspect-square overflow-hidden bg-ice">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small static image
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105 sm:p-4"
                  />
                ) : (
                  <div className="stripes-light h-full w-full opacity-60" aria-hidden="true" />
                )}
              </div>
              <div
                className={`flex items-center justify-between px-3 py-2.5 text-white sm:px-5 sm:py-4 ${
                  i % 2 ? "bg-chocolate" : "bg-cherry"
                }`}
              >
                <span className="text-sm font-bold sm:text-xl">{c.name}</span>
                <span aria-hidden="true" className="hidden text-xl transition group-hover:translate-x-1 sm:inline">
                  →
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function StoreHome() {
  return (
    <>
      <section className="stripes-frame px-3 py-3 sm:px-6 sm:py-6">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-white md:grid-cols-2">
          <div className="stripes-light grid place-items-center px-6 py-8 md:order-last md:p-10">
            <Logo priority className="w-44 sm:w-56 md:w-72" />
          </div>
          <div className="flex flex-col justify-center px-5 py-8 sm:px-12 sm:py-16">
            <p className="mb-3 w-fit rounded-full bg-cherry px-4 py-1 text-xs tracking-widest text-white uppercase">
              The first drop
            </p>
            <h1 className="text-[1.75rem] leading-tight font-bold text-cherry sm:text-5xl">Dress the everyday, softly.</h1>
            <p className="mt-4 max-w-md leading-relaxed">
              Knitwear for women who move through a full day — work, errands, evenings out. Six hero pieces, three
              colourways.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:flex">
              <Link
                href="/shop"
                className="rounded-full bg-cherry px-5 py-3 text-center text-sm font-bold whitespace-nowrap sm:px-7 sm:text-base tracking-wider text-white uppercase transition hover:bg-chocolate"
              >
                Shop now
              </Link>
              <Link
                href="/size-guide"
                className="rounded-full border-[1.5px] border-chocolate px-5 py-3 text-center text-sm font-bold whitespace-nowrap sm:px-7 sm:text-base tracking-wider uppercase transition hover:border-cherry hover:text-cherry"
              >
                Size guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-ice">
        <ul className="mx-auto grid max-w-6xl divide-y divide-ice px-4 sm:grid-cols-3 sm:divide-y-0">
          {promises.map((p) => (
            <li key={p.title} className="py-3 sm:px-6 sm:py-5 sm:text-center">
              <h2 className="text-xs font-bold tracking-wider text-cherry uppercase sm:text-sm">{p.title}</h2>
              <p className="mt-0.5 text-xs sm:mt-1 sm:text-sm">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <h2 className="text-2xl font-bold sm:text-3xl">The first drop</h2>
          <Link href="/shop" className="py-2 text-sm underline underline-offset-4 hover:text-cherry">
            Shop all
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton />}>
          <Featured />
        </Suspense>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 sm:pb-14">
        <h2 className="mb-4 text-2xl sm:mb-6 font-bold sm:text-3xl">Shop by category</h2>
        <Suspense fallback={<div className="h-44 animate-pulse rounded-2xl bg-ice" />}>
          <CategoryTiles />
        </Suspense>
      </section>

      <section className="grid gap-px border-t-4 border-cherry bg-ice sm:grid-cols-3">
        {pillars.map((p) => (
          <div key={p.n} className="bg-white px-5 py-6 sm:p-10">
            <span className="text-sm text-cherry">{p.n}</span>
            <h3 className="mt-1 font-bold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed">{p.body}</p>
          </div>
        ))}
      </section>
    </>
  );
}
