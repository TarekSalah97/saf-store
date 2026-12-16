import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/store/policy-page";

export const metadata: Metadata = { title: "Returns & exchanges" };

/*
 * DRAFT for the owner. The 14-day (change of mind) and 30-day (faulty item) periods follow
 * Egypt's Consumer Protection Law 181/2018 — don't go below them. Who pays return
 * delivery and how cash orders are refunded are proposals: have them confirmed.
 */
export default function ReturnsPage() {
  return (
    <TextPage title="Returns & exchanges" draft>
      <h2>Changed your mind?</h2>
      <p>You have 14 days from the day you receive your order to return it for a refund or exchange it.</p>
      <ul>
        <li>The piece must be unworn and unwashed, with its tags attached.</li>
        <li>Please keep your order number.</li>
        <li>Exchanges depend on the size or colour being in stock. If it isn’t, we refund you.</li>
        <li>The same rules apply to sale pieces.</li>
      </ul>
      <h2>Faulty or wrong item?</h2>
      <p>
        Tell us within 30 days of receiving it. We’ll replace it or refund you in full, and we pay for the return
        delivery.
      </p>
      <h2>Return delivery</h2>
      <p>If you changed your mind, the return delivery fee is yours to pay. The original delivery fee isn’t refunded.</p>
      <h2>Refunds</h2>
      <p>
        We check the piece when it reaches us, then refund you within 7 days by InstaPay, mobile wallet or bank
        transfer.
      </p>
      <h2>How to start</h2>
      <p>
        <Link href="/contact">Contact us</Link> with your order number and what you’d like to do.
      </p>
    </TextPage>
  );
}
