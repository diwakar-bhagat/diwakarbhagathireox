import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { ReportSkeleton } from "@/components/proof/ReportSkeleton";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { page, textLink } from "@/components/ui/styles";
import { findOpenWork } from "@/lib/proof/openwork";
import { WORK_PLACES, YC_PROJECTS } from "@/lib/proof/projects";
import { pageSeo } from "@/lib/seo";
import { webEnv } from "@/lib/proof/web-env";

export const metadata: Metadata = pageSeo({
  title: "Open issues in YC open-source projects",
  description: `Recent GitHub issues in ${YC_PROJECTS.length} open-source Y Combinator projects that nobody has taken yet. Pick one, get it merged and show it as proof.`,
  path: "/open-work",
});

const rows = "divide-y divide-rule border-y border-rule";

async function Issues() {
  await connection();
  const work = await findOpenWork(webEnv());
  if (work.status !== "ok" || work.issues.length === 0) {
    return (
      <p>
        {work.status === "limited"
          ? "GitHub is limiting requests right now. Try again in an hour, or "
          : work.status === "unavailable"
            ? "GitHub couldn't be read. Try again in a few minutes, or "
            : "No open issues match right now. You can "}
        <a href={WORK_PLACES[0].url} className={textLink}>
          look on GitHub
        </a>
        .
      </p>
    );
  }
  return (
    <ul className={rows}>
      {work.issues.map((issue) => (
        <li key={issue.url}>
          <a href={issue.url} className="group grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline">
            <span className="text-sm text-ink-muted">
              {issue.project} <span className="whitespace-nowrap">YC {issue.batch}</span>
            </span>
            <bdi className="font-medium wrap-anywhere group-hover:underline group-hover:underline-offset-4">{issue.title}</bdi>
            <span className="text-sm text-ink-muted tabular-nums">{issue.opened}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function OpenWorkPage() {
  return (
    <main className={`${page} min-h-svh`}>
      <TwoToneHeading as="h1" size="title" first="Open work" second="nobody has taken yet." />
      <p className="mt-6 text-lede text-ink-muted">
        {`Recent issues in ${YC_PROJECTS.length} open-source Y Combinator projects. None has an assignee or a linked pull request. Get one merged and it goes to the top of your proof report.`}
      </p>
      <div className="mt-10">
        <Suspense fallback={<ReportSkeleton label="Reading open issues from GitHub." />}>
          <Issues />
        </Suspense>
      </div>
      <h2 className="mt-20 text-3xl">Where else to look</h2>
      <ul className={`${rows} mt-5`}>
        {WORK_PLACES.map((place) => (
          <li key={place.name}>
            <a href={place.url} className="group flex items-baseline justify-between gap-4 py-4">
              <span className="group-hover:underline group-hover:underline-offset-4">{place.name}</span>
              <span className="flex items-center gap-1.5 text-right text-sm text-ink-muted">
                {place.does}
                <ArrowUpRight aria-hidden size={14} className="shrink-0" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-ink-muted">None of these projects and sites are partners of hireox. They are good places to start.</p>
    </main>
  );
}
