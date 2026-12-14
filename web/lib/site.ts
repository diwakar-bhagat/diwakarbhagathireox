import { ROUNDS } from "./catalog";

// The name in the logo, page titles and search results. Sentences use the short form, hireox.
export const SITE_NAME = "hireox";

export const REPOSITORY = "https://github.com/diwakar-bhagat/diwakarbhagathireox";
export const COMPANY_LINKEDIN = "https://www.linkedin.com/company/hireox/";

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

// The email forms save to Firebase. Without its key a save never finishes, so the forms stay off the page until it is set.
export const FORMS_OPEN = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

const LEGACY_PATHS = Object.values(LEGACY_ROUTES);

export const closedRedirects = () =>
  INTERVIEWS_OPEN ? [] : LEGACY_PATHS.map((path) => ({ source: `${path}/:rest*`, destination: "/practice", permanent: false }));

export type NavLink = { label: string; href: string };
// Diwakar's own public profiles, as linked from diwakarbhagat.com.
export const DIWAKAR_PROFILES: readonly NavLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/diwakarbhagat" },
  { label: "X", href: "https://x.com/Diwakarjiii" },
  { label: "GitHub", href: "https://github.com/diwakar-bhagat" },
  { label: "Reddit", href: "https://www.reddit.com/user/D_SLimSHady/" },
  { label: "Portfolio", href: "https://diwakarbhagat.com" },
];

export type FooterColumn = { title: string; links: NavLink[] };

export function footerColumns(opts: { supportEmail?: string }): FooterColumn[] {
  const company: NavLink[] = [
    { label: "About", href: "/about" },
    { label: "Outbound calls", href: "/outbound-calls" },
    { label: "hireox on LinkedIn", href: COMPANY_LINKEDIN },
  ];
  if (opts.supportEmail) company.push({ label: "Contact", href: `mailto:${opts.supportEmail}` });

  return [
    {
      title: "Proof",
      links: [
        { label: "Proof report", href: "/proof" },
        { label: "Assignments", href: "/assignments" },
        { label: "Open work", href: "/open-work" },
        { label: "Claude and terminal", href: "/connect" },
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
    { title: "Diwakar Bhagat", links: [...DIWAKAR_PROFILES] },
  ];
}

export function footerLegalLine(opts: { year: number; legalEntity?: string; supportEmail?: string }): string[] {
  const parts = [`© ${opts.year} ${SITE_NAME}`];
  if (opts.legalEntity) parts.push(opts.legalEntity);
  if (opts.supportEmail) parts.push(opts.supportEmail);
  return parts;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://hireox.in").replace(/\/+$/, "");
}
