import { INTERVIEWS_OPEN } from "@/lib/site";
import { Faq, type FaqItem } from "@/components/ui/Faq";

const ITEMS: FaqItem[] = [
  {
    q: "Does hireox need my password?",
    a: "No. It reads what anyone can see on your profiles. It doesn't post, follow or change anything.",
  },
  {
    q: "Why isn't there one overall score?",
    a: "A single number hides where it came from. The report shows each piece of evidence, who checked it and a link, so the reader can decide.",
  },
  {
    q: "Can I use AI on an assignment?",
    a: "Yes. Teams work that way now. You say which tools you used and what you corrected, and the checks run the code either way.",
  },
  {
    q: "Could someone fake it?",
    a: "Someone could enter a profile that isn't theirs, so the report says hireox hasn't confirmed the owner. Assignment checks run on your own computer. Push the folder to a public repository and anyone can run them again.",
  },
  {
    q: "What does it cost?",
    a: `The report, the list of open work and the assignments are free.${INTERVIEWS_OPEN ? " Practice interviews have their own prices." : ""}`,
  },
];

export function ProofFaq() {
  return <Faq items={ITEMS} />;
}
