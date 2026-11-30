import { LEGACY_ROUTES } from "@/lib/site";
import { primaryButton, section } from "@/components/ui/styles";

export function StartCta() {
  return (
    <section aria-labelledby="start-heading" className={`${section} border-t border-rule text-center`}>
      <h2 id="start-heading" className="text-4xl md:text-5xl">
        Run your first interview tonight.
      </h2>
      <a href={LEGACY_ROUTES.startInterview} className={`${primaryButton} mt-8`}>
        Start a free interview
      </a>
    </section>
  );
}
