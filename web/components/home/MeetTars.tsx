import { INTERVIEW_FACTS } from "@/lib/catalog";
import { section, sectionHeading } from "@/components/ui/styles";

const BEATS = [
  {
    title: "It reads your resume.",
    body: "Upload a PDF. TARS pulls out your projects, skills and the claims behind them, and decides what to ask about.",
  },
  {
    title: "It interviews you, out loud.",
    body: `${INTERVIEW_FACTS.questionCount} questions, asked and answered by voice. Each one is written after your last answer, so a vague answer gets a sharper follow-up.`,
  },
  {
    title: "It scores what you said.",
    body: "Every answer is scored on structure, examples, depth, trade-offs and clarity, with written feedback on what to change.",
  },
];

export function MeetTars() {
  return (
    <section aria-labelledby="meet-tars" className={`${section} border-t border-rule`}>
      <h2 id="meet-tars" className={sectionHeading}>
        Meet TARS, your interviewer.
      </h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3">
        {BEATS.map((beat, i) => (
          <li key={beat.title}>
            <p aria-hidden className="font-display text-4xl text-accent">
              {i + 1}
            </p>
            <h3 className="mt-3 text-xl">{beat.title}</h3>
            <p className="mt-2 text-ink-muted">{beat.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
