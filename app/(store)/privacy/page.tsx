import { LegalPage } from "@/components/LegalPage";
import { SHOP } from "@/lib/config";

export const metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy" updated="December 2026">
      <h2>What we collect</h2>
      <p>When you order, we collect your name, phone number, delivery address, optional email and the note you add.</p>

      <h2>Why</h2>
      <ul>
        <li>To prepare, ship and deliver your order.</li>
        <li>To contact you about your order, its delivery or a problem.</li>
      </ul>
      <p>We do not sell your data and we do not send you advertising without your agreement.</p>

      <h2>Who receives it</h2>
      <ul>
        <li>Our supplier and the delivery company, only what they need to ship your parcel (name, phone, address).</li>
        <li>Whish Money, which processes your payment. We never see or store your Whish password or credentials.</li>
      </ul>

      <h2>Your bag</h2>
      <p>The products in your bag are stored only in your own browser, so they stay there between visits.</p>

      <h2>How long we keep it</h2>
      <p>Order details are kept as long as needed for delivery, refunds and our accounting records.</p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete your personal data at any time by writing to{" "}
        <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>.
      </p>
    </LegalPage>
  );
}
