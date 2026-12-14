import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssignmentCommands } from "@/components/home/Assignments";
import { JsonLd } from "@/components/site/JsonLd";
import { page, textLink } from "@/components/ui/styles";
import { ASSIGNMENTS, getAssignment } from "@/lib/proof/assignments";
import { readBrief } from "@/lib/proof/brief";
import { assignmentGraph, pageSeo } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => ASSIGNMENTS.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getAssignment((await params).slug);
  if (!a) return {};
  return pageSeo({
    title: `${a.title}: ${a.role} assignment`,
    description: `${a.summary} Fix it in about ${a.minutes} minutes and run ${a.checks} checks on your own computer. Free.`,
    path: `/assignments/${a.slug}`,
  });
}

// The briefs mark code with backticks, so every second piece is code.
function Prose({ text }: { text: string }) {
  return text.split("`").map((piece, i) => (i % 2 ? <code key={i} className="font-mono text-sm wrap-anywhere text-ink">{piece}</code> : piece));
}

export default async function AssignmentPage({ params }: Props) {
  const a = getAssignment((await params).slug);
  if (!a) notFound();
  const brief = readBrief(a.slug);

  return (
    <main className={page}>
      <JsonLd data={assignmentGraph(a)} />
      <p className="text-sm text-ink-muted">
        <Link href="/assignments" className={textLink}>Assignments</Link> · {a.role} · {a.minutes} min · {a.checks} checks
      </p>
      <h1 className="mt-3 text-title text-balance">{a.title}</h1>
      {brief.intro.map((paragraph) => (
        <p key={paragraph} className="mt-6 text-lg leading-relaxed text-ink-muted">
          <Prose text={paragraph} />
        </p>
      ))}

      <h2 className="mt-12 text-2xl">What you are given</h2>
      <pre tabIndex={0} className="mt-4 overflow-x-auto rounded-card border border-rule bg-panel p-5 font-mono text-sm leading-relaxed">
        <code>{brief.example}</code>
      </pre>

      <h2 className="mt-12 text-2xl">What your fix has to do</h2>
      <ol className="mt-4 list-decimal divide-y divide-rule border-y border-rule pl-6 marker:text-ink-muted">
        {brief.rules.map((rule) => (
          <li key={rule} className="py-4 pl-2 leading-relaxed">
            <Prose text={rule} />
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-2xl">Start it</h2>
      <AssignmentCommands slug={a.slug} stacked />
    </main>
  );
}
