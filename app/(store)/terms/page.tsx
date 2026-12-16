import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { SHOP } from "@/lib/config";

export const metadata = { title: "Terms of sale" };

export default function Terms() {
  return (
    <LegalPage title="Terms of sale" updated="December 2026">
      <h2>Who we are</h2>
      <p>
        {SHOP.name} is an online shop based in {SHOP.city}. Contact: <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>,
        WhatsApp {SHOP.phone}.
      </p>

      <h2>Prices</h2>
      <p>
        All prices are in US dollars and include the product. The delivery fee, if any, is shown at checkout before you pay.
        Prices can change at any time, but the price you pay is the one shown when you place your order.
      </p>

      <h2>Orders and payment</h2>
      <p>
        An order is confirmed once the payment is received. Payments are processed by Whish Money: we never see or store your
        Whish credentials. If an item becomes unavailable after you pay, we tell you and refund it in full.
      </p>

      <h2>Delivery</h2>
      <p>
        Delivery times and conditions are described on our <Link href="/shipping">shipping page</Link>.
      </p>

      <h2>Returns and refunds</h2>
      <p>
        Cancellations, damaged or missing items and refunds are covered by our <Link href="/refunds">returns &amp; refunds policy</Link>.
      </p>

      <h2>Product information</h2>
      <p>
        We describe products as accurately as we can. Colours can look slightly different on screen. If you have a question
        about an item before ordering, contact us.
      </p>

      <h2>Liability</h2>
      <p>
        Our responsibility for an order is limited to the amount you paid for it. Nothing in these terms limits your rights
        under Lebanese consumer protection law.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. The version that applies is the one published when you placed your order.</p>
    </LegalPage>
  );
}
