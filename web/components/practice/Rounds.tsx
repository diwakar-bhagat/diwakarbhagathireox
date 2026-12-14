import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { section } from "@/components/ui/styles";
import { RoundDeck } from "./RoundDeck";

export function Rounds() {
  return (
    <section id="rounds" data-orb="left" aria-labelledby="rounds-heading" className={`${section} flex min-h-svh scroll-mt-0 flex-col justify-center`}>
      <TwoToneHeading
        id="rounds-heading"
        size="statement"
        first="Pick the round you have coming up,"
        second="and hear the questions early."
        className="fx-arrive"
      />
      <div className="mt-10">
        <RoundDeck />
      </div>
    </section>
  );
}
