"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { Code, MessagesSquare } from "lucide-react";
import { ROUNDS, formatRoundFacts, type Round } from "@/lib/catalog";
import { LEGACY_ROUTES } from "@/lib/site";
import { ButtonArrow } from "@/components/ui/ButtonArrow";
import { primaryButton, textLink } from "@/components/ui/styles";

const GLYPH = { hr: MessagesSquare, technical: Code } as const;
const along = (n: number) => ({ "--along": n }) as CSSProperties;

type CardProps = { round: Round; index: number; open: boolean; panelId: string; onOpen: () => void };

function DeckCard({ round, index, open, panelId, onOpen }: CardProps) {
  const Glyph = GLYPH[round.slug];
  const tilt = index === 0 ? "-rotate-6" : "rotate-6 -ml-6 sm:-ml-10";
  return (
    <button
      type="button"
      aria-pressed={open}
      aria-controls={panelId}
      onClick={onOpen}
      style={along(index)}
      className={`fx-card relative flex aspect-7/10 w-40 flex-col overflow-hidden rounded-card p-4 text-left transition-transform duration-200 ease-card sm:w-60 sm:p-6 ${tilt} ${
        open ? "z-10 -translate-y-4" : "hover:-translate-y-2"
      }`}
    >
      <span className="font-semibold tracking-tight text-2xl leading-tight sm:text-3xl">{round.name}</span>
      <span className="mt-2 text-sm leading-snug text-ink-muted">{round.covers}</span>
      <Glyph aria-hidden strokeWidth={1} className="absolute -bottom-4 -right-4 size-24 text-ink/10 sm:size-36" />
    </button>
  );
}

export function RoundDeck() {
  const [slug, setSlug] = useState<Round["slug"]>("technical");
  const panelId = useId();
  const round = ROUNDS.find((r) => r.slug === slug)!;

  return (
    <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-10">
      <div className="flex justify-center py-6">
        {ROUNDS.map((r, i) => (
          <DeckCard key={r.slug} round={r} index={i} open={r.slug === slug} panelId={panelId} onOpen={() => setSlug(r.slug)} />
        ))}
      </div>
      <div id={panelId} style={along(0.9)} className="fx-card rounded-card p-6 sm:p-9">
        <p className="text-sm text-ink-muted">{formatRoundFacts()}</p>
        <h3 className="mt-2 text-4xl">{round.name}</h3>
        <p className="mt-7 text-sm text-ink-muted">TARS might ask:</p>
        <blockquote className="mt-2 text-2xl font-medium leading-snug tracking-tight">{round.sampleQuestion}</blockquote>
        <ul className="mt-7 flex flex-col gap-2 border-t border-rule pt-5 text-sm leading-relaxed text-ink-muted">
          {round.tarsDoes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href={LEGACY_ROUTES.startInterview} className={primaryButton}>
            Start this interview
            <ButtonArrow />
          </a>
          <Link href={`/rounds/${round.slug}`} className={`${textLink} py-3 text-sm`}>
            More about the {round.name}
          </Link>
        </div>
      </div>
    </div>
  );
}
