"use client";

import { useState } from "react";
import { ProofReport } from "@/components/proof/ProofReport";
import { StepList } from "@/components/ui/StepList";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { section } from "@/components/ui/styles";
import { SAMPLE_PROOF } from "@/lib/proof/sample";
import { STRENGTHS, STRENGTH_COPY } from "@/lib/proof/types";

const STEPS = STRENGTHS.map((strength) => STRENGTH_COPY[strength]);

export function ProofWalk() {
  const [step, setStep] = useState(0);
  return (
    <section id="proof" data-orb="right" aria-labelledby="proof-heading" className={section}>
      <TwoToneHeading id="proof-heading" size="statement" first="Anyone can claim a skill." second="The report shows who checked it." className="fx-arrive" />
      <div className="mt-12 grid items-start gap-8 lg:grid-cols-[20rem_1fr]">
        <StepList label="Kinds of proof, strongest first" steps={STEPS} current={step} onPick={setStep} />
        <ProofReport report={SAMPLE_PROOF} sample lit={STRENGTHS[step]} />
      </div>
    </section>
  );
}
