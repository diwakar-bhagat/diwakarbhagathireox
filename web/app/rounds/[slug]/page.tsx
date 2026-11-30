import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ROUNDS, getRound, formatRoundFacts } from "@/lib/catalog";
import { LEGACY_ROUTES } from "@/lib/site";
import { primaryButton } from "@/components/ui/styles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ROUNDS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const round = getRound((await params).slug);
  if (!round) return {};
  return { title: `${round.name} mock interview · HireOX`, description: round.summary };
}

export default async function RoundPage({ params }: Props) {
  const round = getRound((await params).slug);
  if (!round) notFound();

  return (
    <main className="mx-auto max-w-3xl px-5 py-20">
      <p className="text-sm text-ink-muted">{formatRoundFacts()}</p>
      <h1 className="mt-3 text-5xl leading-tight">{round.name}</h1>
      <p className="mt-5 text-lg text-ink-muted">{round.summary}</p>

      <h2 className="mt-12 text-2xl">What TARS does</h2>
      <ul className="mt-4 flex list-disc flex-col gap-2 pl-5">
        {round.tarsDoes.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl">TARS might ask:</h2>
      <blockquote className="mt-4 border-l-2 border-accent pl-4 font-display text-xl">{round.sampleQuestion}</blockquote>

      <a href={LEGACY_ROUTES.startInterview} className={`${primaryButton} mt-12`}>
        Start an interview
      </a>
    </main>
  );
}
