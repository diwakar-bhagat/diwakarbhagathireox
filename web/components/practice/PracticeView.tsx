import type { ReportSummaryData } from "@/lib/report";
import { INTERVIEWS_OPEN } from "@/lib/site";
import { Orb } from "@/components/orb/Orb";
import { PracticeHero } from "./PracticeHero";
import { MeetTars } from "./MeetTars";
import { InterviewAct } from "./InterviewAct";
import { Rounds } from "./Rounds";
import { ReportWalk } from "./ReportWalk";
import { Pricing } from "./Pricing";
import { PracticeFaq } from "./PracticeFaq";
import { PracticeCta } from "./PracticeCta";

export function PracticeView({ report }: { report: ReportSummaryData | null }) {
  return (
    <>
      <Orb />
      <main className="relative">
        <PracticeHero />
        <MeetTars />
        <InterviewAct />
        <Rounds />
        <ReportWalk report={report} />
        {INTERVIEWS_OPEN && <Pricing />}
        <PracticeFaq />
        <PracticeCta />
      </main>
    </>
  );
}
