import type { Metadata } from "next";
import { PracticeView } from "@/components/practice/PracticeView";
import { pageSeo } from "@/lib/seo";
import { loadSampleReport } from "@/lib/load-report";

export const metadata: Metadata = pageSeo({
  title: "Mock interviews that ask about your own resume",
  path: "/practice",
  description: "TARS reads your resume, asks what a real panel would, and scores every answer against what you said.",
});

export default function PracticePage() {
  return <PracticeView report={loadSampleReport()} />;
}
