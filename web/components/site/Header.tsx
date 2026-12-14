"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { INTERVIEWS_OPEN, LEGACY_ROUTES, SITE_NAME, type NavLink } from "@/lib/site";
import { Coin } from "@/components/coin/Coin";
import { primaryButton } from "@/components/ui/styles";

const LINKS: NavLink[] = [
  { label: "Proof report", href: "/proof" },
  { label: "Assignments", href: "/assignments" },
  { label: "Open work", href: "/open-work" },
  { label: "Practice", href: "/practice" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-20 print:hidden ${open ? "bg-paper" : "fx-header"}`}>
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-16">
        <Link href="/" className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Coin className="-ml-0.5 size-10" />
          {SITE_NAME}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="py-2 text-sm text-ink-muted hover:text-ink">
              {link.label}
            </Link>
          ))}
          {INTERVIEWS_OPEN && (
            <a
              href={LEGACY_ROUTES.signIn}
              className="fx-press fx-glass inline-flex min-h-11 items-center rounded-full px-5 text-sm font-medium"
            >
              Sign in
            </a>
          )}
        </nav>
        <button
          ref={toggle}
          type="button"
          className="fx-press -mr-2.5 grid size-11 place-items-center rounded-full md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden size={22} /> : <Menu aria-hidden size={22} />}
        </button>
      </div>
      <nav id={menuId} aria-label="Main" hidden={!open} className="border-b border-rule px-5 pb-6 pt-1 md:hidden">
        <ul className="flex flex-col divide-y divide-rule">
          {(INTERVIEWS_OPEN ? [...LINKS, { label: "Sign in", href: LEGACY_ROUTES.signIn }] : LINKS).map((link) => (
            <li key={link.href}>
              <a href={link.href} className="block py-3.5 text-lg" onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/proof" onClick={() => setOpen(false)} className={`${primaryButton} mt-5 w-full`}>
          Build my report
        </Link>
      </nav>
    </header>
  );
}
