import { ROUNDS } from "./catalog";

// Routes still served by the legacy Vite client through the fallback rewrite.
export const LEGACY_ROUTES = {
  startInterview: "/interview",
  signIn: "/auth",
  pricing: "/pricing",
  history: "/history",
} as const;

export type NavLink = { label: string; href: string };
export type FooterColumn = { title: string; links: NavLink[] };

export function footerColumns(opts: { supportEmail?: string }): FooterColumn[] {
  const company: NavLink[] = [
    { label: "About", href: "/about" },
    { label: "Outbound calls", href: "/outbound-calls" },
  ];
  if (opts.supportEmail) company.push({ label: "Contact", href: `mailto:${opts.supportEmail}` });

  return [
    {
      title: "Proof",
      links: [
        { label: "Proof report", href: "/proof" },
        { label: "Assignments", href: "/#assignments" },
        { label: "Open work", href: "/open-work" },
      ],
    },
    {
      title: "Practice",
      links: [
        { label: "How it works", href: "/practice" },
        ...ROUNDS.map((r) => ({ label: r.name, href: `/rounds/${r.slug}` })),
        { label: "Pricing", href: LEGACY_ROUTES.pricing },
      ],
    },
    { title: "Company", links: company },
  ];
}

export function footerLegalLine(opts: { year: number; legalEntity?: string; supportEmail?: string }): string[] {
  const parts = [`© ${opts.year} hireox`];
  if (opts.legalEntity) parts.push(opts.legalEntity);
  if (opts.supportEmail) parts.push(opts.supportEmail);
  return parts;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://hireox.in").replace(/\/+$/, "");
}
