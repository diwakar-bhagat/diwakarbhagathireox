import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { JsonLd } from "@/components/site/JsonLd";
import { pageSeo, siteGraph } from "@/lib/seo";
import { SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  ...pageSeo({
    title: "turn your GitHub into proof of work",
    description:
      "hireox turns your public GitHub, Codeforces and LeetCode into a free report where every line has a link, then gives you real work to add to it.",
    path: "/",
  }),
  applicationName: SITE_NAME,
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  // The codes Google Search Console and Bing Webmaster Tools give to prove who owns the site.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-paper text-ink font-text antialiased">
        <JsonLd data={siteGraph()} />
        <a
          href="#content"
          className="fixed left-4 top-4 z-30 -translate-y-24 rounded-full bg-ink px-5 py-3 font-medium text-on-ink focus:translate-y-0 print:hidden"
        >
          Skip to content
        </a>
        <Header />
        <div id="content" tabIndex={-1} className="outline-none">
          {children}
        </div>
        <Footer
          year={new Date().getFullYear()}
          supportEmail={process.env.SUPPORT_EMAIL || undefined}
          legalEntity={process.env.LEGAL_ENTITY || undefined}
        />
      </body>
    </html>
  );
}
