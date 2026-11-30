import { pickAnswerToRework, type ReportSummaryData } from "@/lib/report";

const QUALITY_LABELS: [keyof ReportSummaryData["cognitive"], string][] = [
  ["structure", "Structure"],
  ["examples", "Examples"],
  ["depth", "Depth"],
  ["tradeoffs", "Trade-offs"],
  ["clarity", "Clarity"],
];

const outOf10 = (n: number) => `${n.toFixed(1)} / 10`;

export function ReportSummary({ report }: { report: ReportSummaryData }) {
  const rework = pickAnswerToRework(report.questions);

  return (
    <article className="rounded-card border border-rule bg-paper-raised p-6 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
        <div>
          <p className="text-sm text-ink-muted">Target role</p>
          <p className="font-display text-2xl">{report.targetRole}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-ink-muted">Readiness</p>
          <p className="font-display text-3xl">{outOf10(report.overall.readinessScore10)}</p>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-5">
        {QUALITY_LABELS.map(([key, label]) => (
          <div key={key}>
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="text-lg font-semibold">{report.cognitive[key].toFixed(1)}</dd>
          </div>
        ))}
      </dl>

      {rework && (
        <section aria-labelledby="rework-heading" className="rounded-card border border-accent p-5">
          <h3 id="rework-heading" className="text-lg">
            Rework this answer first
          </h3>
          <p className="mt-2 font-medium">
            Q{rework.index}. {rework.text}
          </p>
          <p className="mt-1 text-sm text-ink-muted">Scored {outOf10(rework.score10!)}</p>
          {rework.feedback && <p className="mt-3">{rework.feedback}</p>}
        </section>
      )}

      <ol aria-label="Questions" className="mt-6 flex flex-col divide-y divide-rule">
        {report.questions.map((q) => (
          <li key={q.index} className="grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
            <div>
              <p className="font-medium">
                Q{q.index}. {q.text}
              </p>
              {q.feedback && <p className="mt-1 text-sm text-ink-muted">{q.feedback}</p>}
            </div>
            <p className="text-sm font-semibold sm:text-right">
              {q.answered && q.score10 !== null ? outOf10(q.score10) : "Not answered"}
            </p>
          </li>
        ))}
      </ol>
    </article>
  );
}
