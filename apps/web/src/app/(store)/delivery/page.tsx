import type { Metadata } from "next";
import { TextPage } from "@/components/store/policy-page";
import { ZONES } from "@/lib/egypt";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Delivery & payment",
  description: "SAF delivery fees and estimated times for every governorate in Egypt. Pay cash on delivery.",
};

export default function DeliveryPage() {
  return (
    <TextPage title="Delivery & payment">
      <p>
        We deliver to all 27 governorates. Delivery is <strong>free on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}</strong>.
        Below that, the fee depends on where you live.
      </p>
      <ul className="!list-none !space-y-3 !pl-0">
        {ZONES.map((z) => (
          <li key={z.name} className="rounded-2xl bg-ice p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="!pt-0 !text-base">{z.name}</h2>
              <p className="text-sm">
                <strong>{formatPrice(z.fee)}</strong> · {z.days}
              </p>
            </div>
            {Object.keys(z.governorates).length > 1 && (
              <p className="mt-1 text-sm text-chocolate/75">{Object.values(z.governorates).join(", ")}</p>
            )}
          </li>
        ))}
      </ul>
      <p className="text-sm">
        Delivery times are estimates. Your exact fee is shown at checkout before you order.
      </p>
      <h2>Payment</h2>
      <p>Pay the courier in cash when your order arrives. You don’t need a card, and we don’t ask for payment in advance.</p>
    </TextPage>
  );
}
