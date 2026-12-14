import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Listing, ListingSkeleton } from "@/components/store/listing";
import { getCategory } from "@/lib/medusa/catalog";

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const category = await getCategory((await params).category);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description || `Shop SAF ${category.name.toLowerCase()}. Cash on delivery across Egypt.`,
  };
}

async function CategoryListing({ params }: Pick<PageProps<"/shop/[category]">, "params">) {
  const category = await getCategory((await params).category);
  if (!category) notFound();
  return (
    <Listing
      activeCategory={category.handle}
      heading={
        <div>
          <h1 className="text-3xl font-bold text-cherry sm:text-4xl">{category.name}</h1>
          {category.description && <p className="mt-2 max-w-2xl leading-relaxed">{category.description}</p>}
        </div>
      }
      filter={{ categoryId: category.id }}
    />
  );
}

export default function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CategoryListing params={params} />
    </Suspense>
  );
}
