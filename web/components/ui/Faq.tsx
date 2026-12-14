import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { section } from "./styles";

export type FaqItem = { q: string; a: ReactNode };

export function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <section data-orb="off" aria-labelledby="faq-heading" className={section}>
      <div className="mx-auto max-w-3xl">
        <h2 id="faq-heading" className="text-statement">
          Questions
        </h2>
        <div className="mt-8 divide-y divide-rule border-y border-rule">
          {items.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus aria-hidden size={18} className="shrink-0 text-ink-muted transition-transform duration-200 ease-ink group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
