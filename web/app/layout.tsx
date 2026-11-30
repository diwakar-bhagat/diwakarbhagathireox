import type { Metadata } from "next";
import localFont from "next/font/local";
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
  title: "HireOX",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${plexSans.variable}`}>
      <body className="bg-paper text-ink font-text antialiased">{children}</body>
    </html>
  );
}
