import type { Metadata } from "next";
import { Listing } from "@/components/store/listing";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Shop SAF knitwear: tops, cardigans and sets. Cash on delivery across Egypt.",
};

export default function ShopPage() {
  return (
    <Listing
      heading={<h1 className="text-3xl font-bold text-cherry sm:text-4xl">Shop all</h1>}
      filter={{}}
    />
  );
}
