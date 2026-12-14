"use client";

import Link from "next/link";
import { MotionToggle } from "@/components/site/MotionToggle";
import { usePaused } from "@/lib/motion";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { secondaryButton, wrap } from "@/components/ui/styles";
import { WORK_PLACES, YC_PROJECTS } from "@/lib/proof/projects";

type Item = { name: string; note: string; url: string };

const PLACES: Item[] = WORK_PLACES.map((p) => ({ name: p.name, note: p.does, url: p.url }));
const PROJECTS: Item[] = YC_PROJECTS.map((p) => ({ name: p.name, note: `YC ${p.batch}`, url: `https://github.com/${p.repo}/issues` }));

function Row({ label, items, back }: { label: string; items: Item[]; back?: boolean }) {
  return (
    <div className="fx-ticker overflow-x-auto py-1">
      <div className={`fx-drift flex w-max ${back ? "fx-drift-back" : ""}`}>
        {/* The second copy fills the gap while the first one leaves. Only the first is read out or focused. */}
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-label={copy ? undefined : label} aria-hidden={copy || undefined} className={`flex shrink-0 ${copy ? "motion-reduce:hidden" : ""}`}>
            {items.map((item) => (
              <li key={item.name}>
                <a href={item.url} tabIndex={copy ? -1 : undefined} className="flex items-baseline gap-2.5 whitespace-nowrap px-6 py-3 hover:underline hover:underline-offset-4">
                  <span className="text-2xl font-semibold tracking-tight sm:text-3xl">{item.name}</span>
                  <span className="text-sm text-ink-muted">{item.note}</span>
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
        <p className="text-sm text-ink-muted">None of these work with hireox. Each name opens the place itself.</p>
      </div>
    </section>
  );
}
