import { ROUNDS, formatRoundFacts } from "@/lib/catalog";
import { section, sectionHeading } from "@/components/ui/styles";
import { RoundCard } from "./RoundCard";

export function Rounds() {
  return (
    <section id="rounds" aria-labelledby="rounds-heading" className={`${section} scroll-mt-20 border-t border-rule`}>
      <h2 id="rounds-heading" className={sectionHeading}>
        Choose your round.
      </h2>
      <p className="mt-3 text-ink-muted">{formatRoundFacts()}</p>
      <div className="mt-10 grid items-start gap-6 md:grid-cols-2">
        {ROUNDS.map((round) => (
          <RoundCard key={round.slug} round={round} />
        ))}
      </div>
    </section>
  );
}
