import { LEGACY_ROUTES } from "@/lib/site";
import { ButtonArrow } from "@/components/ui/ButtonArrow";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { primaryButton } from "@/components/ui/styles";

export function PracticeCta() {
  return (
    <section data-orb="above" aria-labelledby="start-heading" className="relative flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <div aria-hidden className="fx-veil absolute inset-0" />
      <div className="relative">
        <TwoToneHeading id="start-heading" size="title" first="Run your first interview" second="tonight." className="fx-arrive" />
        <a href={LEGACY_ROUTES.startInterview} className={`${primaryButton} mt-10`}>
          Start a free interview
          <ButtonArrow />
        </a>
      </div>
    </section>
  );
}
