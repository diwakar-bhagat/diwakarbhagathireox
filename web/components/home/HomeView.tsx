import type { ReportSummaryData } from "@/lib/report";
import { Hero } from "./Hero";
import { MeetTars } from "./MeetTars";
import { Rounds } from "./Rounds";
import { ReportWalk } from "./ReportWalk";
import { Faq } from "./Faq";
import { StartCta } from "./StartCta";

export function HomeView({ report }: { report: ReportSummaryData | null }) {
  return (
    <main>
      <Hero hasReport={report !== null} />
      <MeetTars />
      <Rounds />
      {report && <ReportWalk report={report} />}
      <Faq />
      <StartCta />
    </main>
  );
}
