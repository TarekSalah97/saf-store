import type { LineItem } from "@/lib/medusa/types";
import { formatPrice } from "@/lib/shop";
import { ProductImage } from "./product-image";

/** Read-only list of what's being bought (checkout summary and order confirmation). */
export function OrderLines({ items }: { items: LineItem[] }) {
  return (
    <ul className="space-y-3">
      {[...items]
        .sort((a, b) => a.id.localeCompare(b.id))
        .map((line) => (
          <li key={line.id} className="flex items-center gap-3 text-sm">
            <div className="w-14 shrink-0 overflow-hidden rounded-lg bg-white">
              <ProductImage src={line.thumbnail} alt="" className="aspect-[4/5]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{line.product_title ?? line.title}</p>
              <p className="text-chocolate/75">
                {line.variant_title && `${line.variant_title} · `}Qty {line.quantity}
              </p>
            </div>
            <p className="whitespace-nowrap">{formatPrice(line.unit_price * line.quantity)}</p>
          </li>
        ))}
    </ul>
  );
}
