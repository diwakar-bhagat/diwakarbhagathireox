import Link from "next/link";
import { INTERVIEW_FACTS } from "@/lib/catalog";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { secondaryButton, section } from "@/components/ui/styles";

export function PracticeLink() {
  return (
    <section data-orb="off" aria-labelledby="practice-heading" className={section}>
      <div className="mx-auto max-w-3xl">
        <TwoToneHeading id="practice-heading" size="statement" first="Then practise explaining it." second="Out loud, to TARS." />
        <p className="mt-6 text-lede text-ink-muted">
          {`TARS reads your resume and asks about the work on it, for ${INTERVIEW_FACTS.questionCount} questions. Every answer gets a score and a reason.`}
        </p>
        <Link href="/practice" className={`${secondaryButton} mt-8`}>
          See how practice works
        </Link>
      </div>
    </section>
  );
}
