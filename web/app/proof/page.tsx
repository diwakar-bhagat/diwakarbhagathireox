import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { HandleForm } from "@/components/proof/HandleForm";
import { LiveReport } from "@/components/proof/LiveReport";
import { ReportSkeleton } from "@/components/proof/ReportSkeleton";
import { JsonLd } from "@/components/site/JsonLd";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { page, textLink } from "@/components/ui/styles";
import { readHandles } from "@/lib/proof/handles";
import { buildReport } from "@/lib/proof/report";
import { SOURCES, type Handles, type Source } from "@/lib/proof/types";
import { pageSeo, reportGraph } from "@/lib/seo";
import { webEnv } from "@/lib/proof/web-env";

type Search = Promise<Record<string, string | string[] | undefined>>;

async function readSearch(searchParams: Search) {
  const params = await searchParams;
  const typed: Partial<Record<Source, string>> = {};
  for (const source of SOURCES) {
    const value = params[source];
    if (value !== undefined) typed[source] = Array.isArray(value) ? value[0] : value;
  }
  return typed;
}

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const asked = Object.keys(await readSearch(searchParams)).length > 0;
  return {
    ...pageSeo({
      title: "Free proof report from GitHub, LeetCode and Codeforces",
      description: "Turn your public GitHub, Codeforces, LeetCode and Stack Overflow into one free report where every line has a link and shows who checked it.",
      path: "/proof",
    }),
    // A report is about a person. It's theirs to share, not for search engines to list.
    robots: asked ? { index: false } : undefined,
  };
}

async function Report({ handles }: { handles: Handles }) {
  return <LiveReport report={await buildReport(handles, webEnv())} />;
}

export default async function ProofPage({ searchParams }: { searchParams: Search }) {
  const typed = await readSearch(searchParams);
  const { handles, errors } = readHandles(typed);
  const found = Object.keys(handles).length > 0;
  const empty = Object.keys(typed).length > 0 && !found && Object.keys(errors).length === 0;

  return (
    <main className={`${page} min-h-svh print:min-h-0 print:py-0`}>
      <JsonLd data={reportGraph()} />
      <TwoToneHeading as="h1" size="title" first="Your proof," second="sorted by who checked it." />
      <div className="mt-10 print:hidden">
        <HandleForm key={JSON.stringify(typed)} typed={typed} errors={errors} empty={empty} />
      </div>
      {!found && (
        <p className="mt-10 border-t border-rule pt-6 text-ink-muted">
          You can also{" "}
          <Link href="/connect" className={textLink}>
            build it from Claude or a terminal
          </Link>
          .
        </p>
      )}
      {found && (
        <div className="mt-14 print:mt-8">
          <Suspense key={JSON.stringify(handles)} fallback={<ReportSkeleton label="Reading your public profiles. This can take 10 seconds." />}>
            <Report handles={handles} />
          </Suspense>
        </div>
      )}
    </main>
  );
}
