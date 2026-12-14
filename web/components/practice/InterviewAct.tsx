"use client";

import { SAMPLE_EXCHANGE, SAMPLE_RESUME } from "@/lib/sample-interview";
import { INTERVIEW_FACTS } from "@/lib/catalog";
import { StepList } from "@/components/ui/StepList";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { usePinnedSteps } from "@/components/ui/usePinnedSteps";
import { wrap } from "@/components/ui/styles";

const STEPS = [
  {
    title: "It reads your resume",
    body: "Upload a PDF. TARS pulls out your projects, skills and the claims behind them.",
  },
  {
    title: "It asks about your claims",
    body: `${INTERVIEW_FACTS.questionCount} questions, asked out loud. You answer by voice, or type if you prefer.`,
  },
  {
    title: "It follows up",
    body: "Each question is written after your last answer, so a vague answer gets a sharper question.",
  },
] as const;

function Resume({ marked }: { marked: boolean }) {
  return (
    <div className="rounded-field bg-ink p-5 text-on-ink sm:p-7">
      <p className="font-semibold tracking-tight text-2xl">{SAMPLE_RESUME.role}</p>
      {SAMPLE_RESUME.jobs.map((job) => (
        <div key={job.title} className="mt-4">
          <p className="border-b border-on-ink-muted pb-1 text-sm font-semibold">{job.title}</p>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed text-on-ink-muted">
            {job.lines.map((line) => (
              <li key={line.before + line.claim}>
                {line.before}
                {line.claim && (
                  <mark
                    className={`rounded-sm px-0.5 text-on-ink transition-colors duration-300 ${marked ? "bg-accent" : "bg-transparent"}`}
                  >
                    {line.claim}
                  </mark>
                )}
                {line.after}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="mt-4 text-sm text-on-ink-muted">Skills: {SAMPLE_RESUME.skills}</p>
    </div>
  );
}

function Turn({ who, text, shown }: { who: "TARS" | "You"; text: string; shown: boolean }) {
  return (
    <li
      className={`max-w-md rounded-card border p-4 transition-[opacity,transform] duration-300 ease-ink ${
        who === "You" ? "self-end border-rule bg-paper-raised" : "border-field bg-panel"
      } ${shown ? "opacity-100" : "translate-y-3 opacity-0"}`}
      aria-hidden={!shown}
    >
      <p className="text-sm text-ink-muted">{who}</p>
      <p className={`mt-1 ${who === "TARS" ? "text-lg leading-snug" : "text-sm leading-relaxed"}`}>{text}</p>
    </li>
  );
}

export function InterviewAct() {
  const { ref, step, goTo } = usePinnedSteps(STEPS.length);

  return (
    <section ref={ref} data-orb="right" aria-labelledby="interview-heading" className="relative py-24 pinned:h-[340svh] pinned:py-0">
      <div className="pinned:sticky pinned:top-0 pinned:flex pinned:h-svh pinned:flex-col pinned:justify-center pinned:pt-16">
        <div className={wrap}>
          <TwoToneHeading
            id="interview-heading"
            size="statement"
            first="TARS reads your resume,"
            second="then asks about what it finds."
            className="fx-arrive"
          />
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[18rem_1fr]">
            <StepList label="How an interview goes" steps={STEPS} current={step} onPick={goTo} />
            <figure className="rounded-card border border-rule bg-panel p-3 sm:p-4">
              <figcaption className="px-1 pb-3 text-sm text-ink-muted">Sample interview</figcaption>
              <div className="grid items-start gap-4 md:grid-cols-2">
                <Resume marked={step > 0} />
                <ol aria-label="Sample conversation" className="flex flex-col gap-3">
                  <Turn who="TARS" text={SAMPLE_EXCHANGE.question} shown={step > 0} />
                  <Turn who="You" text={SAMPLE_EXCHANGE.answer} shown={step > 1} />
                  <Turn who="TARS" text={SAMPLE_EXCHANGE.followUp} shown={step > 1} />
                </ol>
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
