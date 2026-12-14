"use client";

import { useEffect, useState } from "react";
import { secondaryButton } from "@/components/ui/styles";
import { rereadReport, unreadSources } from "@/lib/proof/report";
import { SOURCE_NAMES, type ProofReport as Report } from "@/lib/proof/types";
import { SITE_NAME, siteUrl } from "@/lib/site";
import { browserEnv } from "@/lib/proof/web-env";
import { ProofReport } from "./ProofReport";

const COPIED_MS = 2000;

type Copy = "idle" | "copied" | "failed";
const COPY_LABELS: Record<Copy, string> = { idle: "Copy link", copied: "Link copied", failed: "Copy it from the address bar" };

// The report as the server read it. Anything the server was refused is read once more from the visitor's browser.
export function LiveReport({ report: first }: { report: Report }) {
  const [report, setReport] = useState(first);
  const [copy, setCopy] = useState<Copy>("idle");
  const unread = unreadSources(first);
  const [rereading, setRereading] = useState(unread.length > 0);

  useEffect(() => {
    if (unreadSources(first).length === 0) return;
    let left = false;
    void rereadReport(first, browserEnv()).then((next) => {
      if (left) return;
      setReport(next);
      setRereading(false);
    });
    return () => {
      left = true;
    };
  }, [first]);

  useEffect(() => {
    if (copy !== "copied") return;
    const timer = setTimeout(() => setCopy("idle"), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copy]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopy("copied");
    } catch (error) {
      console.error("copying the report's link failed", error);
      setCopy("failed");
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <button type="button" onClick={copyLink} className={secondaryButton}>
          <span aria-live="polite">{COPY_LABELS[copy]}</span>
        </button>
        <button type="button" onClick={() => window.print()} disabled={rereading} className={secondaryButton}>
          Save as PDF
        </button>
      </div>
      <p role="status" className="text-sm text-ink-muted print:hidden not-empty:mb-4">
        {rereading ? `Reading ${unread.map((s) => SOURCE_NAMES[s.source]).join(" and ")} from your browser.` : ""}
      </p>
      <p className="mb-1 hidden text-sm print:block">Made by {SITE_NAME} at {siteUrl().replace(/^https?:\/\//, "")}/proof</p>
      <ProofReport report={report} rereading={rereading ? unread.map((s) => s.source) : undefined} />
    </>
  );
}
