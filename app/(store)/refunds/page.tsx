import { LegalPage } from "@/components/LegalPage";
import { SHOP } from "@/lib/config";

export const metadata = { title: "Returns & refunds" };

export default function Refunds() {
  return (
    <LegalPage title="Returns & refunds" updated="December 2026">
      <h2>Cancelling an order</h2>
      <p>
        Orders are sent to our supplier quickly after payment. You can cancel within <b>2 hours</b> of paying by contacting
        us, and we refund you in full. After that, the order may already be prepared and can no longer be cancelled.
      </p>

      <h2>Damaged, wrong or missing items</h2>
      <p>If your order arrives damaged, is not what you ordered, or an item is missing:</p>
      <ul>
        <li>Contact us within <b>48 hours</b> of delivery.</li>
        <li>Send your order number and clear photos of the problem.</li>
        <li>We send a replacement or refund you, your choice. You do not need to send the item back unless we ask.</li>
      </ul>

      <h2>Order not received</h2>
      <p>
        If your order has not arrived 30 days after payment and tracking shows no progress, contact us. We will reship it or
        refund you in full.
      </p>

      <h2>Change of mind</h2>
      <p>
        Because our products ship from abroad, we cannot accept returns for a change of mind or a wrong size chosen at
        checkout. Please check the size and colour before ordering, and ask us if you are unsure.
      </p>

      <h2>How refunds are paid</h2>
      <p>
        Refunds are sent to the Whish account used for the payment, within <b>7 business days</b> after we approve them.
      </p>

      <h2>Contact</h2>
      <p>
        <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a> · WhatsApp{" "}
        <a href={SHOP.whatsappLink} target="_blank" rel="noopener">{SHOP.phone}</a>
      </p>
    </LegalPage>
  );
}
