import Link from "next/link";
import { ButtonArrow } from "@/components/ui/ButtonArrow";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { primaryButton } from "@/components/ui/styles";

export function StartCta() {
  return (
    <section data-orb="above" aria-labelledby="start-heading" className="relative flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <div aria-hidden className="fx-veil absolute inset-0" />
      <div className="relative">
        <TwoToneHeading id="start-heading" size="title" first="Start with what you" second="have already built." className="fx-arrive" />
        <Link href="/proof" className={`${primaryButton} mt-10`}>
          Build my report
          <ButtonArrow />
        </Link>
      </div>
    </section>
  );
}
