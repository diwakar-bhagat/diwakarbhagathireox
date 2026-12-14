import Link from "next/link";
import { CommandBlock } from "@/components/ui/CommandBlock";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { section, textLink } from "@/components/ui/styles";
import { ASSIGNMENTS } from "@/lib/proof/assignments";
import { siteUrl } from "@/lib/site";

export const ASSIGNMENTS_INTRO =
  "Pick one when you have nothing to show yet. Use your own editor and any AI tools you like. The checks run your code, and you explain what you changed.";

export function AssignmentList({ as: Title }: { as: "h2" | "h3" }) {
  return (
    <ul className="mt-12 divide-y divide-rule border-y border-rule">
      {ASSIGNMENTS.map((a) => (
        <li key={a.slug} className="grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_auto] md:items-baseline">
          <div>
            <Title className="text-2xl">
              <Link href={`/assignments/${a.slug}`} className="hover:underline hover:underline-offset-4">
                {a.title}
              </Link>
            </Title>
            <p className="mt-1.5 max-w-2xl text-ink-muted">{a.summary}</p>
          </div>
          <p className="text-sm text-ink-muted tabular-nums md:text-right">
            {a.role} · {a.minutes} min · {a.checks} checks
          </p>
        </li>
      ))}
    </ul>
  );
}

export function AssignmentCommands({ slug = "agent-loop", stacked = false }: { slug?: string; stacked?: boolean }) {
  return (
    <>
      <div className={`mt-12 grid gap-4 ${stacked ? "" : "lg:grid-cols-2"}`}>
        <CommandBlock
          title="In a terminal"
          commands={[`curl -O ${siteUrl()}/hireox.mjs`, `node hireox.mjs start ${slug}`, `node hireox.mjs check ${slug}`]}
        />
        <CommandBlock
          title="In Claude Code, over MCP"
          commands={[`curl -O ${siteUrl()}/hireox.mjs`, 'claude mcp add hireox -- node "$PWD/hireox.mjs" mcp']}
        />
      </div>
      <p className="mt-4 text-sm text-ink-muted">
        Needs Node 22.13 or newer. To build a report from Claude or a terminal with nothing to download,{" "}
        <Link href="/connect" className={textLink}>
          connect hireox
        </Link>
        .
      </p>
    </>
  );
}

export function Assignments() {
  return (
    <section id="assignments" data-orb="off" aria-labelledby="assignments-heading" className={section}>
      <TwoToneHeading id="assignments-heading" size="statement" first="Three small codebases," second="each with real faults." className="fx-arrive" />
      <p className="mt-6 max-w-2xl text-lede text-ink-muted">{ASSIGNMENTS_INTRO}</p>
      <AssignmentList as="h3" />
      <AssignmentCommands />
    </section>
  );
}
