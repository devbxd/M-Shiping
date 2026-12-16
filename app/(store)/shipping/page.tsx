import { LegalPage } from "@/components/LegalPage";
import { DELIVERY, SHOP } from "@/lib/config";

export const metadata = { title: "Shipping" };

export default function Shipping() {
  return (
    <LegalPage title="Shipping" updated="December 2026">
      <h2>Where we deliver</h2>
      <p>We deliver anywhere in Lebanon, to the address you give at checkout.</p>

      <h2>How it works</h2>
      <p>
        Our products are shipped directly to you from our suppliers&rsquo; warehouses, most of them abroad. As soon as your
        payment is confirmed, your order is placed with the supplier and prepared for shipping.
      </p>

      <h2>Delivery time</h2>
      <p>
        Most orders arrive in <b>{DELIVERY.estimate}</b> after payment. Delays can happen during holidays, busy seasons or
        customs checks. If your order has not arrived 30 days after payment, contact us and we will find a solution.
      </p>

      <h2>Delivery fee</h2>
      <p>
        Delivery costs ${DELIVERY.fee} per order, and is free for orders above ${DELIVERY.freeAbove}. The fee is shown before
        you pay.
      </p>

      <h2>Tracking</h2>
      <p>
        When your parcel ships, a tracking number appears on your order page. Keep the order page link: it shows the status of
        your order at any time.
      </p>

      <h2>Customs</h2>
      <p>
        Small parcels usually go through customs without extra charges. If customs ever ask for a fee on your parcel, we will
        contact you before delivery.
      </p>

      <h2>Questions</h2>
      <p>
        Write to <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a> or WhatsApp us at{" "}
        <a href={SHOP.whatsappLink} target="_blank" rel="noopener">{SHOP.phone}</a>.
      </p>
    </LegalPage>
  );
}
