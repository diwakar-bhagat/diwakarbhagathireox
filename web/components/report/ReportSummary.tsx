import { pickAnswerToRework, type ReportSummaryData } from "@/lib/report";
import { ScoreRadar } from "./ScoreRadar";

const QUALITY_LABELS: [keyof ReportSummaryData["cognitive"], string][] = [
  ["structure", "Structure"],
  ["examples", "Examples"],
  ["depth", "Depth"],
  ["tradeoffs", "Trade-offs"],
  ["clarity", "Clarity"],
];

export const REPORT_PARTS = ["readiness", "qualities", "rework", "questions"] as const;
export type ReportPart = (typeof REPORT_PARTS)[number];

type Props = { report: ReportSummaryData; lit?: ReportPart };

const outOf10 = (n: number) => `${n.toFixed(1)} / 10`;

export function ReportSummary({ report, lit }: Props) {
  const rework = pickAnswerToRework(report.questions);
  // `lit` points at one part, for the homepage walk-through. Without it every part is equal.
  const part = (name: ReportPart) => ({
    "data-part": name,
    className: `rounded-card border bg-paper-raised p-5 transition-opacity duration-300 md:p-6 ${
      lit === name ? "border-accent" : "border-rule"
    } ${lit && lit !== name ? "pinned:opacity-40" : ""}`,
  });

  return (
    <article className="flex flex-col gap-3">
      <header {...part("readiness")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-ink-muted">Target role</p>
            <p className="mt-1 font-semibold tracking-tight text-2xl">{report.targetRole}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-sm text-ink-muted">Readiness</p>
            <p className="mt-1 font-semibold tracking-tight text-4xl tabular-nums">{outOf10(report.overall.readinessScore10)}</p>
          </div>
        </div>
      </header>

      <div {...part("qualities")}>
        <div className="grid items-center gap-6 sm:grid-cols-2">
          <div className="flex justify-center">
            <ScoreRadar scores={QUALITY_LABELS.map(([key, label]) => ({ label, value: report.cognitive[key] }))} />
          </div>
          <dl className="flex flex-col divide-y divide-rule">
            {QUALITY_LABELS.map(([key, label]) => (
              <div key={key} className="flex items-baseline justify-between gap-4 py-2">
                <dt className="text-sm text-ink-muted">{label}</dt>
                <dd className="font-mono text-base tabular-nums">{report.cognitive[key].toFixed(1)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {rework && (
        <section aria-labelledby="rework-heading" {...part("rework")}>
          <h3 id="rework-heading" className="text-xl">
            Rework this answer first
          </h3>
          <p className="mt-3 font-medium">
            Q{rework.index}. {rework.text}
          </p>
          <p className="mt-1 text-sm text-ink-muted">Scored {outOf10(rework.score10!)}</p>
          {rework.feedback && <p className="mt-3 text-ink-muted">{rework.feedback}</p>}
        </section>
      )}

      <div {...part("questions")}>
        <ol aria-label="Questions" className="flex flex-col divide-y divide-rule">
          {report.questions.map((q) => (
            <li key={q.index} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div className="min-w-0 wrap-anywhere">
                <p className="font-medium">
                  Q{q.index}. {q.text}
                </p>
                {q.feedback && <p className="mt-1 text-sm text-ink-muted">{q.feedback}</p>}
              </div>
              <p className="font-mono text-sm tabular-nums sm:text-right">
                {q.answered && q.score10 !== null ? outOf10(q.score10) : "Not answered"}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
