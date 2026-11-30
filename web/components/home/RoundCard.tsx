"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Round } from "@/lib/catalog";
import { LEGACY_ROUTES } from "@/lib/site";
import { secondaryButton } from "@/components/ui/styles";

export function RoundCard({ round }: { round: Round }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <article className="flex flex-col rounded-card border border-rule bg-paper-raised p-6">
      <h3 className="text-2xl">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          {round.name}
          <ChevronDown aria-hidden size={22} className={open ? "rotate-180" : undefined} />
        </button>
      </h3>
      <p className="mt-2 text-ink-muted">{round.summary}</p>
      <div id={panelId} hidden={!open} className="mt-5 border-t border-rule pt-5">
        <h4 className="text-sm font-semibold">What TARS does</h4>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-ink-muted">
          {round.tarsDoes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-5 text-sm font-semibold">TARS might ask:</p>
        <blockquote className="mt-1 border-l-2 border-accent pl-4 font-display text-lg">{round.sampleQuestion}</blockquote>
      </div>
      <a href={LEGACY_ROUTES.startInterview} className={`${secondaryButton} mt-6 self-start`}>
        Start an interview
      </a>
    </article>
  );
}
