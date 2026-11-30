import Link from "next/link";
import { footerColumns, footerLegalLine } from "@/lib/site";
import { NewsletterForm } from "./NewsletterForm";

type FooterProps = { year: number; supportEmail?: string; legalEntity?: string };

export function Footer({ year, supportEmail, legalEntity }: FooterProps) {
  const columns = footerColumns({ supportEmail });
  const legal = footerLegalLine({ year, legalEntity, supportEmail });

  return (
    <footer className="mt-24 border-t border-rule bg-paper-raised">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-6">
          <div>
            <Link href="/" className="font-display text-2xl font-semibold">
              HireOX
            </Link>
            <p className="mt-2 max-w-xs text-sm text-ink-muted">
              Mock interviews with TARS, an AI interviewer that asks about your resume and scores every answer.
            </p>
          </div>
          <NewsletterForm />
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-text text-sm font-semibold">{column.title}</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-ink-muted hover:text-ink">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-rule">
        <p data-testid="legal-line" className="mx-auto max-w-6xl px-5 py-5 text-sm text-ink-muted">
          {legal.join(" · ")}
        </p>
      </div>
    </footer>
  );
}
