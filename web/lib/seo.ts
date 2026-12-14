import type { Metadata } from "next";
import { COMPANY_LINKEDIN, DIWAKAR_PROFILES, REPOSITORY, SITE_NAME, siteUrl } from "./site";

type PageSeo = { title: string; description: string; path: string };

// Each page gets its own address in search results and in shared links. The picture is named here because a page's own
// openGraph replaces the one Next.js fills in from app/opengraph-image.tsx.
export function pageSeo({ title, description, path }: PageSeo): Metadata {
  // The homepage answers a search for the name itself, so the name leads there.
  const full = path === "/" ? `${SITE_NAME}: ${title}` : `${title} · ${SITE_NAME}`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: SITE_NAME, type: "website", locale: "en", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: full, description, creator: "@Diwakarjiii", images: ["/opengraph-image"] },
  };
}

type Person = { name: string; href: string };

const DIWAKAR = { "@type": "Person", "@id": "https://diwakarbhagat.com/#person", name: "Diwakar Bhagat", url: "https://diwakarbhagat.com", sameAs: DIWAKAR_PROFILES.map((p) => p.href) };

// What search engines read to learn the site's name and who is behind it.
export function siteGraph() {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: SITE_NAME,
        alternateName: "hireox.in",
        description: "Builds a proof report from public GitHub, Codeforces, LeetCode and Stack Overflow work, with a link for every line. Made in New Delhi, India.",
        url: `${base}/`,
        logo: `${base}/apple-icon.png`,
        sameAs: [COMPANY_LINKEDIN, REPOSITORY],
        member: DIWAKAR,
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: SITE_NAME,
        alternateName: "hireox.in",
        url: `${base}/`,
        inLanguage: "en",
        publisher: { "@id": `${base}/#organization` },
      },
    ],
  };
}

export function reportGraph() {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "hireox proof report",
    url: `${base}/proof`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    publisher: { "@id": `${base}/#organization` },
  };
}

export function teamGraph(team: readonly Person[]) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${base}/about`,
    about: { "@id": `${base}/#organization` },
    mentions: team.map((p) => (p.name === DIWAKAR.name ? DIWAKAR : { "@type": "Person", name: p.name, sameAs: [p.href] })),
  };
}

export function assignmentGraph(a: { slug: string; title: string; summary: string; minutes: number }) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: a.title,
    description: a.summary,
    url: `${base}/assignments/${a.slug}`,
    learningResourceType: "Coding assignment",
    timeRequired: `PT${a.minutes}M`,
    isAccessibleForFree: true,
    inLanguage: "en",
    provider: { "@id": `${base}/#organization` },
  };
}
