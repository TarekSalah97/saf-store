import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/store/policy-page";

export const metadata: Metadata = { title: "Privacy" };

/* DRAFT for the owner. Describes what the code does today; update it when adding Paymob, analytics or Meta Pixel. */
export default function PrivacyPage() {
  return (
    <TextPage title="Privacy" draft>
      <h2>What we collect</h2>
      <ul>
        <li>When you order: your name, mobile number, address, what you bought and, if you give it, your email.</li>
        <li>When you join our list: your email and, if you give them, your name and mobile number.</li>
      </ul>
      <h2>What we use it for</h2>
      <ul>
        <li>Preparing, delivering and supporting your order.</li>
        <li>Telling you about new drops, only if you joined our list.</li>
      </ul>
      <h2>Who sees it</h2>
      <p>
        The courier who delivers your order, and the companies that host our shop and send our emails. We don’t sell
        your details.
      </p>
      <h2>Cookies</h2>
      <p>We use only the cookies the shop needs: one remembers your bag and one shows your last order.</p>
      <h2>Your choices</h2>
      <p>
        <Link href="/contact">Contact us</Link> to see, correct or delete your details, or to leave our list. We may
        need to keep order records that the law requires.
      </p>
    </TextPage>
  );
}
