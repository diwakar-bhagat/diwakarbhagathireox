"use client";

import { useEffect, useState } from "react";

export function CommandBlock({ title, commands }: { title: string; commands: readonly string[] }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () =>
    navigator.clipboard.writeText(commands.join("\n")).then(
      () => setState("copied"),
      () => setState("failed"),
    );

  return (
    <div className="min-w-0 rounded-card border border-rule bg-panel">
      <div className="flex items-center justify-between gap-4 border-b border-rule py-1.5 pl-5 pr-2">
        <h3 className="text-sm font-medium tracking-normal">{title}</h3>
        <button type="button" onClick={copy} className="fx-press min-h-11 rounded-field px-3 text-sm text-ink-muted hover:text-ink">
          <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select and copy it" : "Copy"}</span>
          <span className="sr-only"> {title}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={title} className="overflow-x-auto p-5 font-mono text-sm leading-relaxed">
        <code>{commands.join("\n")}</code>
      </pre>
    </div>
  );
}
