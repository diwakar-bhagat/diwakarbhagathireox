import Link from "next/link";
import { INTERVIEWS_OPEN } from "@/lib/site";
import { ButtonArrow } from "@/components/ui/ButtonArrow";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { primaryButton } from "@/components/ui/styles";
import { StartInterview } from "./StartInterview";

export function PracticeCta() {
  return (
    <section data-orb="above" aria-labelledby="start-heading" className="relative flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <div aria-hidden className="fx-veil absolute inset-0" />
      <div className="relative">
        {INTERVIEWS_OPEN ? (
          <>
            <TwoToneHeading id="start-heading" size="title" first="Run your first interview" second="tonight." className="fx-arrive" />
            <StartInterview className="mt-10">Start a free interview</StartInterview>
          </>
        ) : (
          <>
            <TwoToneHeading id="start-heading" size="title" first="Interviews are closed for now." second="Start with your proof." className="fx-arrive" />
            <Link href="/proof" className={`${primaryButton} mt-10`}>
              Build my report
              <ButtonArrow />
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
