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
  const company: NavLink[] = [{ label: "About", href: "/about" }];
  if (opts.supportEmail) company.push({ label: "Contact", href: `mailto:${opts.supportEmail}` });

  return [
    { title: "Rounds", links: ROUNDS.map((r) => ({ label: r.name, href: `/rounds/${r.slug}` })) },
    {
      title: "Product",
      links: [
        { label: "Mock interviews", href: LEGACY_ROUTES.startInterview },
        { label: "Pricing", href: LEGACY_ROUTES.pricing },
      ],
    },
    { title: "Company", links: company },
  ];
}

export function footerLegalLine(opts: { year: number; legalEntity?: string; supportEmail?: string }): string[] {
  const parts = [`© ${opts.year} HireOX`];
  if (opts.legalEntity) parts.push(opts.legalEntity);
  if (opts.supportEmail) parts.push(opts.supportEmail);
  return parts;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://hireox.in").replace(/\/+$/, "");
}
