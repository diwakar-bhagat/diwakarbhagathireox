import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "hireox · Show your work before the interview",
  description:
    "hireox turns your public GitHub, Codeforces and LeetCode into a report where every line has a link, then gives you real work to add to it.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-paper text-ink font-text antialiased">
        <a
          href="#content"
          className="fixed left-4 top-4 z-30 -translate-y-24 rounded-full bg-ink px-5 py-3 font-medium text-on-ink focus:translate-y-0"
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
