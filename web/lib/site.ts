import { ROUNDS } from "./catalog";

// Routes still served by the legacy Vite client through the fallback rewrite.
export const LEGACY_ROUTES = {
  startInterview: "/interview",
  signIn: "/auth",
  pricing: "/pricing",
  history: "/history",
} as const;

// Sign-in, interviews and passes run on the API in server/. While it can't answer, this stays false: their links are
// gone and their addresses lead to /practice, which says so. Set it to true once /health on the API returns 200.
export const INTERVIEWS_OPEN: boolean = false;

const LEGACY_PATHS = Object.values(LEGACY_ROUTES);

export const closedRedirects = () =>
  INTERVIEWS_OPEN ? [] : LEGACY_PATHS.map((path) => ({ source: `${path}/:rest*`, destination: "/practice", permanent: false }));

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
        ...(INTERVIEWS_OPEN ? [{ label: "Pricing", href: LEGACY_ROUTES.pricing }] : []),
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
