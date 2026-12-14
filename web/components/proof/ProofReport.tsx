import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OWNERSHIP_NOTE, problemWith, readOn } from "@/lib/proof/copy";
import {
  SOURCE_NAMES,
  STRENGTHS,
  STRENGTH_COPY,
  type Evidence,
  type Gap,
  type Source,
  type ProofReport as Report,
  type SourceResult,
  type Strength,
} from "@/lib/proof/types";
import { textLink } from "@/components/ui/styles";

const card = "rounded-card border border-rule bg-paper-raised p-5 md:p-6";

const NEXT: Record<Gap["next"], { label: string; href: string }> = {
  assignment: { label: "Choose an assignment", href: "/#assignments" },
  "open-work": { label: "Find an open issue", href: "/open-work" },
};

function SourceRow({ result, rereading }: { result: SourceResult; rereading: boolean }) {
  const problem = rereading ? null : problemWith(result);
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <p className="font-medium">
        {SOURCE_NAMES[result.source]}{" "}
        {result.url && (
          <a href={result.url} className={`${textLink} font-normal text-ink-muted`}>
            <bdi>{result.handle}</bdi>
          </a>
        )}
      </p>
      {problem ? (
        <p className="mt-1 text-sm text-danger">{problem}</p>
      ) : (
        <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {result.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-ink-muted">{fact.label}</dt>
              <dd className="tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}

function EvidenceRow({ item }: { item: Evidence }) {
  const title = <bdi className="wrap-anywhere">{item.title}</bdi>;
  return (
    <li className="break-inside-avoid py-3.5 first:pt-0 last:pb-0">
      {item.url ? (
        <a href={item.url} className="group inline-flex items-start gap-1.5 font-medium hover:underline hover:underline-offset-4">
          {title}
          <ArrowUpRight aria-hidden size={16} className="mt-1 shrink-0 text-ink-muted" />
        </a>
      ) : (
        <p className="font-medium">{title}</p>
      )}
      <p className="mt-0.5 line-clamp-2 text-sm text-ink-muted wrap-anywhere">
        {SOURCE_NAMES[item.source]} · <bdi>{item.detail}</bdi>
        {item.date && ` · ${item.date}`}
      </p>
    </li>
  );
}

type Props = { report: Report; sample?: boolean; lit?: Strength; rereading?: Source[] };

export function ProofReport({ report, sample, lit, rereading }: Props) {
  const evidence = report.sources.flatMap((source) => source.evidence);
  // "Nothing found" is only true of profiles that could be read.
  const anyRead = report.sources.some((source) => source.status === "ok");
  return (
    <article className="flex flex-col gap-3">
      <p className="mb-1 w-fit bg-paper text-sm text-ink-muted">
        {sample ? "Sample report. The names and numbers are written to show the layout." : `${readOn(report.generatedAt)} ${OWNERSHIP_NOTE}`}
      </p>
      <ul className={`${card} divide-y divide-rule`}>
        {report.sources.map((source) => (
          <SourceRow key={source.source} result={source} rereading={rereading?.includes(source.source) ?? false} />
        ))}
      </ul>
      {anyRead && STRENGTHS.map((strength) => {
        const items = evidence.filter((e) => e.strength === strength);
        return (
          <section
            key={strength}
            aria-label={STRENGTH_COPY[strength].title}
            className={`${card} transition-colors duration-200 ${lit === strength ? "border-accent" : ""}`}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-xl">{STRENGTH_COPY[strength].title}</h3>
              <span className="text-sm text-ink-muted tabular-nums">{items.length}</span>
            </div>
            {!sample && <p className="mt-1 text-sm text-ink-muted">{STRENGTH_COPY[strength].body}</p>}
            {items.length > 0 ? (
              <ul className="mt-4 divide-y divide-rule">
                {items.map((item) => (
                  <EvidenceRow key={`${item.title}${item.url}`} item={item} />
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm">Nothing found yet.</p>
            )}
          </section>
        );
      })}
      {report.gaps.length > 0 && (
        <section aria-labelledby="next-heading" className="pt-10 print:hidden">
          <h2 id="next-heading" className="text-3xl">
            What to do next
          </h2>
          <ol className="mt-5 divide-y divide-rule border-y border-rule">
            {report.gaps.map((gap) => (
              <li key={gap.id} className="py-5">
                <h3 className="text-xl">{gap.title}</h3>
                <p className="mt-1.5 text-ink-muted">{gap.body}</p>
                <Link href={NEXT[gap.next].href} className={`${textLink} mt-2 inline-block py-2`}>
                  {NEXT[gap.next].label}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}
