import type { Metadata } from "next";
import { AssignmentCommands, AssignmentList, ASSIGNMENTS_INTRO } from "@/components/home/Assignments";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { page } from "@/components/ui/styles";
import { pageSeo } from "@/lib/seo";

export const metadata: Metadata = pageSeo({
  title: "Coding assignments with real bugs to fix",
  description: "Free take-home style assignments in backend, AI engineering and data. Fix a small broken codebase and run the checks on your own computer.",
  path: "/assignments",
});

export default function AssignmentsPage() {
  return (
    <main className={page}>
      <TwoToneHeading as="h1" size="title" first="Coding assignments" second="with real faults to fix." />
      <p className="mt-6 text-lede text-ink-muted">{ASSIGNMENTS_INTRO}</p>
      <AssignmentList as="h2" />
      <AssignmentCommands stacked />
    </main>
  );
}
