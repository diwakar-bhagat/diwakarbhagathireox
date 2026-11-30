"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Menu, X } from "lucide-react";
import { LEGACY_ROUTES, type NavLink } from "@/lib/site";

const LINKS: NavLink[] = [
  { label: "Rounds", href: "/#rounds" },
  { label: "Pricing", href: LEGACY_ROUTES.pricing },
  { label: "Sign in", href: LEGACY_ROUTES.signIn },
];

const primaryClass =
  "inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent hover:bg-ink";

export function Header() {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="font-display text-2xl font-semibold">
          HireOX
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 sm:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-sm text-ink-muted hover:text-ink">
              {link.label}
            </a>
          ))}
          <a href={LEGACY_ROUTES.startInterview} className={primaryClass}>
            Start a free interview
          </a>
        </nav>
        <button
          type="button"
          className="rounded-card p-2 sm:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden size={22} /> : <Menu aria-hidden size={22} />}
        </button>
      </div>
      <nav
        id={menuId}
        aria-label="Main"
        hidden={!open}
        className="border-t border-rule px-5 pb-5 pt-3 sm:hidden"
      >
        <ul className="flex flex-col gap-3">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="block py-1 text-ink" onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={LEGACY_ROUTES.startInterview} className={`${primaryClass} mt-4 w-full`}>
          Start a free interview
        </a>
      </nav>
    </header>
  );
}
