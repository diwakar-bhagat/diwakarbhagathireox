"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { logoOf } from "@/lib/proof/projects";

export type LogoItem = { name: string; note: string; url: string };

// Half of a row has to be wider than the widest screen, or a gap shows before it starts again.
const LOGOS_PER_HALF = 36;

const subscribe = () => () => {};

export function LogoRow({ label, items, back }: { label: string; items: LogoItem[]; back?: boolean }) {
  // The copies exist only for the movement. Left out of the HTML, they can't bury the page's own words in repeated links.
  const running = useSyncExternalStore(subscribe, () => true, () => false);
  const copies = running ? 2 * Math.ceil(LOGOS_PER_HALF / items.length) : 1;
  return (
    <div data-nosnippet="" className="fx-ticker overflow-x-auto">
      <div className={`flex w-max ${running ? "fx-drift" : ""} ${back ? "fx-drift-back" : ""}`}>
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
