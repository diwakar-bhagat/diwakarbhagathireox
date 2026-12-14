import { INTERVIEW_FACTS } from "@/lib/catalog";
import { INTERVIEWS_OPEN, LEGACY_ROUTES } from "@/lib/site";
import { Faq, type FaqItem } from "@/components/ui/Faq";
import { textLink } from "@/components/ui/styles";

const ITEMS: FaqItem[] = [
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
];

const COST: FaqItem = {
  q: "What does it cost?",
  a: (
    <>
      {`Your first ${INTERVIEW_FACTS.freeInterviews} interviews are free. After that, a Day, Week or Month pass gives you up to ${INTERVIEW_FACTS.passInterviewsPerDay} interviews a day. See `}
      <a href={LEGACY_ROUTES.pricing} className={textLink}>
        pricing
      </a>
      .
    </>
  ),
};

export function PracticeFaq() {
  return <Faq items={INTERVIEWS_OPEN ? [...ITEMS, COST] : ITEMS} />;
}
