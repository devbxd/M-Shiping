import Link from "next/link";
import type { ReactNode } from "react";

export const LEGAL_LINKS = [
  ["/shipping", "Shipping"],
  ["/refunds", "Returns & refunds"],
  ["/terms", "Terms of sale"],
  ["/privacy", "Privacy"],
  ["/contact", "Contact"],
] as const;

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="wrap legal">
      <div className="page-title">
        <h1 className="display">{title}</h1>
        <p className="muted" style={{ margin: "8px 0 0" }}>Last updated {updated}</p>
      </div>
      <div className="legal-body">{children}</div>
      <nav className="legal-nav" aria-label="Policies">
        {LEGAL_LINKS.map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
