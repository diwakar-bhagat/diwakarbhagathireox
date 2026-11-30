import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const newsreader = localFont({
  src: "./fonts/newsreader-latin.woff2",
  weight: "400 700",
  variable: "--font-newsreader",
  display: "swap",
});

const plexSans = localFont({
  src: "./fonts/ibm-plex-sans-latin.woff2",
  weight: "400 600",
  variable: "--font-plex-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "HireOX · Mock interviews with TARS",
  description:
    "Practise interviews with TARS. It reads your resume, asks what a real panel would, and scores every answer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${plexSans.variable}`}>
      <body className="bg-paper text-ink font-text antialiased">
        <Header />
        {children}
        <Footer
          year={new Date().getFullYear()}
          supportEmail={process.env.SUPPORT_EMAIL || undefined}
          legalEntity={process.env.LEGAL_ENTITY || undefined}
        />
      </body>
    </html>
  );
}
