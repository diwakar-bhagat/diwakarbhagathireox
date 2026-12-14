"use client";

import { useEffect, useRef } from "react";
import type { ReportSummaryData } from "@/lib/report";
import { SAMPLE_REPORT } from "@/lib/sample-interview";
import { REPORT_PARTS, ReportSummary } from "@/components/report/ReportSummary";
import { StepList } from "@/components/ui/StepList";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { usePinnedSteps } from "@/components/ui/usePinnedSteps";
import { wrap } from "@/components/ui/styles";

// Same order as REPORT_PARTS.
const STEPS = [
  { title: "How ready you are", body: "One score out of 10 for the role you picked." },
  { title: "What's holding it down", body: "Structure, examples, depth, trade-offs and clarity, each scored." },
  { title: "Where to start", body: "Your weakest answer, with what to change in it." },
  { title: "Every answer", body: "Each question with its score and written feedback." },
] as const;

export function ReportWalk({ report }: { report: ReportSummaryData | null }) {
  const { ref, step, goTo } = usePinnedSteps(STEPS.length);
  const frame = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  // When pinned, the report is taller than its window: bring the current part into view.
  useEffect(() => {
    const place = () => {
      const part = sheet.current!.querySelector<HTMLElement>(`[data-part="${REPORT_PARTS[step]}"]`);
      if (!part) return;
      const room = frame.current!.clientHeight;
      const lowest = Math.max(0, sheet.current!.offsetHeight - room);
      const y = Math.min(lowest, Math.max(0, part.offsetTop + part.offsetHeight / 2 - room / 2));
      sheet.current!.style.transform = `translateY(${-y}px)`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [step]);

  return (
    <section
      ref={ref}
      id="report"
      data-orb="right"
      aria-labelledby="report-heading"
      className="relative py-24 pinned:h-[420svh] pinned:py-0"
    >
      <div className="pinned:sticky pinned:top-0 pinned:flex pinned:h-svh pinned:flex-col pinned:pt-28">
        <div className={`${wrap} pinned:flex pinned:min-h-0 pinned:flex-1 pinned:flex-col`}>
          <TwoToneHeading
            id="report-heading"
            size="statement"
            first="Then it scores you,"
            second="on everything you said."
            className="fx-arrive"
          />
          <div className="mt-8 grid gap-8 lg:grid-cols-[18rem_1fr] pinned:min-h-0 pinned:flex-1">
            <StepList label="What's in the report" steps={STEPS} current={step} onPick={goTo} />
            <figure className="pinned:flex pinned:min-h-0 pinned:flex-col">
              <figcaption className="pb-3 text-sm text-ink-muted">
                {report
                  ? "A report from a hireox interview, shared with permission."
                  : "Sample report. The answers and scores are written to show the layout."}
              </figcaption>
              <div ref={frame} className="pinned:fx-window pinned:min-h-0 pinned:flex-1 pinned:overflow-hidden">
                <div ref={sheet} className="relative transition-transform duration-500 ease-ink not-pinned:transform-none!">
                  <ReportSummary report={report ?? SAMPLE_REPORT} lit={REPORT_PARTS[step]} />
                </div>
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
