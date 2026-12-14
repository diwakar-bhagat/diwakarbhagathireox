import { INTERVIEW_FACTS, PASSES, formatRupees } from "@/lib/catalog";
import { LEGACY_ROUTES } from "@/lib/site";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { secondaryButton, section } from "@/components/ui/styles";

const days = new Intl.NumberFormat("en-IN", { style: "unit", unit: "day", unitDisplay: "long" });

export function Pricing() {
  return (
    <section id="pricing" data-orb="off" aria-labelledby="pricing-heading" className={section}>
      <TwoToneHeading
        id="pricing-heading"
        size="title"
        first={`Start with ${INTERVIEW_FACTS.freeInterviews} free interviews,`}
        second="then pay for the days you need."
        className="fx-arrive text-center"
      />
      <ul className="mx-auto mt-14 max-w-3xl divide-y divide-rule border-y border-rule">
        {PASSES.map((pass) => (
          <li key={pass.id} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-6">
            <div>
              <h3 className="text-2xl">{pass.name}</h3>
              <p className="mt-1 text-sm text-ink-muted">{pass.for}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold tracking-tight text-4xl tabular-nums">{formatRupees(pass.amount)}</p>
              <p className="mt-1 text-sm text-ink-muted">once, for {days.format(pass.days)}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-6 max-w-3xl text-sm text-ink-muted">
        {`Every pass includes up to ${INTERVIEW_FACTS.passInterviewsPerDay} interviews a day, with a report for each.`}
      </p>
      <div className="mt-8 flex justify-center">
        <a href={LEGACY_ROUTES.pricing} className={secondaryButton}>
          Buy a pass
        </a>
      </div>
    </section>
  );
}
