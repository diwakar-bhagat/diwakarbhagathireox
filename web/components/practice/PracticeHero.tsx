import { INTERVIEW_FACTS } from "@/lib/catalog";
import { INTERVIEWS_OPEN } from "@/lib/site";
import { primaryButton, secondaryButton } from "@/components/ui/styles";
import { StartInterview } from "./StartInterview";

export function PracticeHero() {
  return (
    <section data-orb="field" className="relative flex min-h-svh flex-col items-center justify-center px-5 py-28 text-center">
      <div aria-hidden className="fx-veil absolute inset-0" />
      <div className="fx-leave relative flex flex-col items-center">
        <h1 className="max-w-5xl text-hero">
          Practise the interview before it counts.
        </h1>
        <p className="mt-6 max-w-2xl text-balance text-lede text-ink-muted">
          TARS reads your resume, asks the questions a real panel would, and scores every answer against what you said.
        </p>
        <div className="mt-9 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row">
          <StartInterview>Start a free interview</StartInterview>
          <a href="#report" className={INTERVIEWS_OPEN ? secondaryButton : primaryButton}>
            See a report
          </a>
        </div>
        <p className="mt-5 text-sm text-ink-muted">
          {INTERVIEWS_OPEN
            ? `Your first ${INTERVIEW_FACTS.freeInterviews} interviews are free.`
            : "New interviews are closed while we repair the server they run on."}
        </p>
      </div>
    </section>
  );
}
