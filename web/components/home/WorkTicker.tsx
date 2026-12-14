import Link from "next/link";
import { LogoRow, type LogoItem } from "@/components/home/LogoRow";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { secondaryButton, wrap } from "@/components/ui/styles";
import { WORK_PLACES, YC_PROJECTS } from "@/lib/proof/projects";

const PLACES: LogoItem[] = WORK_PLACES.map((p) => ({ name: p.name, note: p.does, url: p.url }));
const PROJECTS: LogoItem[] = YC_PROJECTS.map((p) => ({ name: p.name, note: `YC ${p.batch}`, url: `https://github.com/${p.repo}/issues` }));

export function WorkTicker() {
  return (
    <section data-orb="off" aria-labelledby="work-heading" className="py-24 md:py-32">
      <div className={wrap}>
        <TwoToneHeading id="work-heading" size="statement" first="Real work is out in the open." second="Get one change merged." className="fx-arrive" />
      </div>
      <div className="mt-10 border-y border-rule py-3">
        <LogoRow label="Places to find work" items={PLACES} />
        <LogoRow label="Open-source Y Combinator projects" items={PROJECTS} back />
      </div>
      <div className={`${wrap} mt-8 flex flex-wrap items-center gap-x-6 gap-y-4`}>
        <Link href="/open-work" className={secondaryButton}>
          See open issues
        </Link>
        <p className="text-sm text-ink-muted">None of them are partners of hireox. Each logo belongs to its owner and opens their page.</p>
      </div>
    </section>
  );
}
