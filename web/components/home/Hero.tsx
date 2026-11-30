import { INTERVIEW_FACTS } from "@/lib/catalog";
import { LEGACY_ROUTES } from "@/lib/site";
import { primaryButton, secondaryButton } from "@/components/ui/styles";

export function Hero({ hasReport }: { hasReport: boolean }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-20 md:pt-28">
      <h1 className="max-w-3xl text-5xl leading-[1.05] md:text-7xl">Practise the interview before it counts.</h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-muted md:text-xl">
        TARS reads your resume, asks the questions a real panel would, and scores every answer against what you said.
      </p>
      <div className="mt-9 flex flex-wrap items-center gap-3">
        <a href={LEGACY_ROUTES.startInterview} className={primaryButton}>
          Start a free interview
        </a>
        {hasReport && (
          <a href="#report" className={secondaryButton}>
            See a real report
          </a>
        )}
      </div>
      <p className="mt-4 text-sm text-ink-muted">{`Your first ${INTERVIEW_FACTS.freeInterviews} interviews are free.`}</p>
    </section>
  );
}
