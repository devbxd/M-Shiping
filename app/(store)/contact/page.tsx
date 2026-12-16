import { LegalPage } from "@/components/LegalPage";
import { SHOP } from "@/lib/config";

export const metadata = { title: "Contact" };

export default function Contact() {
  return (
    <LegalPage title="Contact" updated="December 2026">
      <p>For a question about a product, an order or a delivery, we answer the same day in most cases.</p>
      <div className="contact-cards">
        <a className="contact-card" href={SHOP.whatsappLink} target="_blank" rel="noopener">
          <span>WhatsApp</span>
          <b>{SHOP.phone}</b>
        </a>
        <a className="contact-card" href={`mailto:${SHOP.email}`}>
          <span>Email</span>
          <b>{SHOP.email}</b>
        </a>
      </div>
      <p className="muted">Please include your order number (for example MS-261216-AB12) if your message is about an order.</p>
      <p className="muted">{SHOP.name} · {SHOP.city}</p>
    </LegalPage>
  );
}
