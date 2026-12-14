import { Orb } from "@/components/orb/Orb";
import { Hero } from "./Hero";
import { ProofWalk } from "./ProofWalk";
import { WorkTicker } from "./WorkTicker";
import { Assignments } from "./Assignments";
import { PracticeLink } from "./PracticeLink";
import { ProofFaq } from "./ProofFaq";
import { ForBusinesses } from "./ForBusinesses";
import { StartCta } from "./StartCta";

export function HomeView() {
  return (
    <>
      <Orb />
      <main className="relative">
        <Hero />
        <ProofWalk />
        <WorkTicker />
        <Assignments />
        <PracticeLink />
        <ProofFaq />
        <ForBusinesses />
        <StartCta />
      </main>
    </>
  );
}
