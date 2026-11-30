import type { ReactNode } from "react";
import { INTERVIEW_FACTS } from "@/lib/catalog";
import { LEGACY_ROUTES } from "@/lib/site";
import { section, sectionHeading } from "@/components/ui/styles";

const ITEMS: { q: string; a: ReactNode }[] = [
  {
    q: "Do I need a microphone?",
    a: "It helps. TARS asks out loud and listens in Chrome and Edge. In other browsers, or if you prefer, you can type your answers.",
  },
  {
    q: "What does TARS ask about?",
    a: "Your resume and the role you choose. If you add a job description, TARS also compares your resume with it and asks about the gaps.",
  },
  {
    q: "How are answers scored?",
    a: "Each answer gets a score out of 10, ratings for structure, examples, depth, trade-offs and clarity, and written feedback. The report lists every question with its score.",
  },
  {
    q: "What does it cost?",
    a: (
      <>
        {`Your first ${INTERVIEW_FACTS.freeInterviews} interviews are free. After that, a Day, Week or Month pass gives you unlimited interviews. See `}
        <a href={LEGACY_ROUTES.pricing} className="underline underline-offset-2">
          pricing
        </a>
        .
      </>
    ),
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-heading" className={`${section} border-t border-rule`}>
      <h2 id="faq-heading" className={sectionHeading}>
        Questions
      </h2>
      <div className="mt-8 max-w-3xl divide-y divide-rule border-y border-rule">
        {ITEMS.map((item) => (
          <details key={item.q} className="group py-4">
            <summary className="cursor-pointer text-lg font-medium">{item.q}</summary>
            <p className="mt-2 text-ink-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
