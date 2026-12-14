import Link from "next/link";
import { footerColumns, footerLegalLine, SITE_NAME } from "@/lib/site";
import { wrap } from "@/components/ui/styles";
import { Coin } from "@/components/coin/Coin";
import { BackedBy } from "./BackedBy";
import { MotionToggle } from "./MotionToggle";
import { NewsletterForm } from "./NewsletterForm";
import { Wordmark } from "./Wordmark";

type FooterProps = { year: number; supportEmail?: string; legalEntity?: string };

export function Footer({ year, supportEmail, legalEntity }: FooterProps) {
  const columns = footerColumns({ supportEmail });
  const legal = footerLegalLine({ year, legalEntity, supportEmail });

  return (
    <footer className="relative overflow-hidden border-t border-rule bg-paper">
      <div className={`${wrap} grid gap-x-8 gap-y-12 pb-14 pt-16 grid-cols-2 sm:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,1fr)]`}>
        <div className="flex flex-col gap-8 col-span-full lg:col-span-1">
          <div>
            <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <Coin className="-ml-0.5 size-9" />
              {SITE_NAME}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
              Show your work before the interview. Every line in a proof report links to where it came from.
            </p>
            <BackedBy className="mt-5" />
          </div>
          <NewsletterForm />
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-normal tracking-normal text-ink-muted">{column.title}</h2>
            <ul className="mt-3 flex flex-col">
              {column.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="inline-block py-2 text-sm hover:underline hover:underline-offset-4">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={wrap}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-rule py-4 text-sm text-ink-muted">
          <p data-testid="legal-line" className="py-2">
            {legal.join(" · ")}
          </p>
          <MotionToggle />
        </div>
      </div>
      <Wordmark />
    </footer>
  );
}
