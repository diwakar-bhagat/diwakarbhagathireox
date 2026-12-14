import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ROUNDS, getRound, formatRoundFacts } from "@/lib/catalog";
import { StartInterview } from "@/components/practice/StartInterview";
import { pageSeo } from "@/lib/seo";
import { page } from "@/components/ui/styles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ROUNDS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const round = getRound((await params).slug);
  if (!round) return {};
  return pageSeo({
    title: `${round.name} mock interview questions and practice`,
    description: `${round.summary} See what TARS asks, what it scores and a sample question.`,
    path: `/rounds/${round.slug}`,
  });
}

export default async function RoundPage({ params }: Props) {
  const round = getRound((await params).slug);
  if (!round) notFound();

  return (
    <main className={page}>
      <p className="text-sm text-ink-muted">{formatRoundFacts()}</p>
      <h1 className="mt-3 text-title">{round.name}</h1>
      <p className="mt-6 text-lede text-ink-muted">{round.summary}</p>

      <h2 className="mt-12 text-2xl">What TARS does</h2>
      <ul className="mt-4 flex flex-col divide-y divide-rule border-y border-rule">
        {round.tarsDoes.map((line) => (
          <li key={line} className="py-4">{line}</li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl">TARS might ask:</h2>
      <blockquote className="mt-4 text-3xl font-medium leading-snug tracking-tight">{round.sampleQuestion}</blockquote>

      <StartInterview className="mt-12">Start an interview</StartInterview>
    </main>
  );
}
