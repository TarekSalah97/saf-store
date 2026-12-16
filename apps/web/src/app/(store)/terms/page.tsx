import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/store/policy-page";

export const metadata: Metadata = { title: "Terms" };

/* DRAFT for the owner: add the registered business name and number before approving. */
export default function TermsPage() {
  return (
    <TextPage title="Terms" draft>
      <p>These terms apply when you order from SAF at safknit.com.</p>
      <h2>Orders</h2>
      <p>
        We may call you to confirm an order before we send it. If a piece turns out to be unavailable, or we can’t
        reach you, we may cancel the order and will tell you.
      </p>
      <h2>Prices and payment</h2>
      <p>
        Prices are in Egyptian pounds and include any VAT that applies. Delivery is added at checkout. You pay in cash
        when your order arrives.
      </p>
      <h2>Colours and sizes</h2>
      <p>
        Screens show colours differently, and knitwear measurements can vary slightly. Please check our{" "}
        <Link href="/size-guide">size guide</Link> before ordering.
      </p>
      <h2>Returns</h2>
      <p>
        See <Link href="/returns">returns and exchanges</Link>. Nothing in these terms limits your rights under
        Egyptian consumer law.
      </p>
    </TextPage>
  );
}
