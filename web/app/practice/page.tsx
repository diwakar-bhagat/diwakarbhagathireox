import type { Metadata } from "next";
import { PracticeView } from "@/components/practice/PracticeView";
import { loadSampleReport } from "@/lib/load-report";

export const metadata: Metadata = {
  title: "Practice interviews with TARS · hireox",
  description: "TARS reads your resume, asks what a real panel would, and scores every answer against what you said.",
};

export default function PracticePage() {
  return <PracticeView report={loadSampleReport()} />;
}
