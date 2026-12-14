import { INTERVIEW_FACTS } from "@/lib/catalog";
import { LEGACY_ROUTES } from "@/lib/site";
import { ButtonArrow } from "@/components/ui/ButtonArrow";
import { primaryButton, secondaryButton } from "@/components/ui/styles";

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
          <a href={LEGACY_ROUTES.startInterview} className={primaryButton}>
            Start a free interview
            <ButtonArrow />
          </a>
          <a href="#report" className={secondaryButton}>
            See a report
          </a>
        </div>
        <p className="mt-5 text-sm text-ink-muted">{`Your first ${INTERVIEW_FACTS.freeInterviews} interviews are free.`}</p>
      </div>
    </section>
  );
}
