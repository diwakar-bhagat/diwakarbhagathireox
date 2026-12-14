"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionToggle } from "@/components/site/MotionToggle";
import { usePaused } from "@/lib/motion";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { secondaryButton, wrap } from "@/components/ui/styles";
import { logoOf, WORK_PLACES, YC_PROJECTS } from "@/lib/proof/projects";

type Item = { name: string; note: string; url: string };

const PLACES: Item[] = WORK_PLACES.map((p) => ({ name: p.name, note: p.does, url: p.url }));
const PROJECTS: Item[] = YC_PROJECTS.map((p) => ({ name: p.name, note: `YC ${p.batch}`, url: `https://github.com/${p.repo}/issues` }));

// Half of a row has to be wider than the widest screen, or a gap shows before it starts again.
const LOGOS_PER_HALF = 36;

function Row({ label, items, back }: { label: string; items: Item[]; back?: boolean }) {
  const copies = 2 * Math.ceil(LOGOS_PER_HALF / items.length);
  return (
    <div className="fx-ticker overflow-x-auto">
      <div className={`fx-drift flex w-max ${back ? "fx-drift-back" : ""}`}>
        {/* Only the first copy is read out or focused. */}
        {Array.from({ length: copies }, (_, copy) => (
          <ul key={copy} aria-label={copy ? undefined : label} aria-hidden={copy > 0 || undefined} className={`flex shrink-0 ${copy ? "motion-reduce:hidden" : ""}`}>
            {items.map((item) => (
              <li key={item.name}>
                <a href={item.url} tabIndex={copy ? -1 : undefined} className="group relative block px-5 pt-3 pb-9 sm:px-7">
                  {/* Not lazy: the row clips its logos, so a browser would fetch each one only as it slides in. */}
                  <Image alt="" src={logoOf(item.name)} width={72} height={72} loading="eager" fetchPriority="low" unoptimized className="size-14 max-w-none rounded-card outline outline-rule -outline-offset-1 sm:size-18" />
                  <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-sm whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {`${item.name}, ${item.note}`}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function WorkTicker() {
  const paused = usePaused();
  return (
    <section data-orb="off" aria-labelledby="work-heading" className="py-24 md:py-32">
      <div className={wrap}>
        <TwoToneHeading id="work-heading" size="statement" first="Real work is out in the open." second="Get one change merged." className="fx-arrive" />
      </div>
      <div data-paused={paused || undefined} className="group/ticker mt-10 border-y border-rule py-3">
        <Row label="Places to find work" items={PLACES} />
        <Row label="Open-source Y Combinator projects" items={PROJECTS} back />
      </div>
      <div className={`${wrap} mt-8 flex flex-wrap items-center gap-x-6 gap-y-4`}>
        <Link href="/open-work" className={secondaryButton}>
          See open issues
        </Link>
        <MotionToggle />
        <p className="text-sm text-ink-muted">None of them work with hireox. Each logo belongs to its owner and opens their own page.</p>
      </div>
    </section>
  );
}
