import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Listing, ListingSkeleton } from "@/components/store/listing";
import { getCollection } from "@/lib/medusa/catalog";

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const collection = await getCollection((await params).handle);
  return collection ? { title: collection.title } : {};
}

async function CollectionListing({ params }: Pick<PageProps<"/collections/[handle]">, "params">) {
  const collection = await getCollection((await params).handle);
  if (!collection) notFound();
  return (
    <Listing
      heading={<h1 className="text-3xl font-bold text-cherry sm:text-4xl">{collection.title}</h1>}
      filter={{ collectionId: collection.id }}
    />
  );
}

export default function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CollectionListing params={params} />
    </Suspense>
  );
}
