import type { ReportSummaryData } from "@/lib/report";
import { ReportSummary } from "@/components/report/ReportSummary";
import { section, sectionHeading } from "@/components/ui/styles";

export function ReportWalk({ report }: { report: ReportSummaryData }) {
  return (
    <section id="report" aria-labelledby="report-heading" className={`${section} scroll-mt-20 border-t border-rule`}>
      <h2 id="report-heading" className={sectionHeading}>
        Every interview ends with a report you can act on.
      </h2>
      <p className="mt-3 text-sm text-ink-muted">A real report from a HireOX interview, shared with permission.</p>
      <div className="mt-10">
        <ReportSummary report={report} />
      </div>
    </section>
  );
}
