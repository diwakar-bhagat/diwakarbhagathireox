import type { Metadata } from "next";
import Link from "next/link";
import { CommandBlock } from "@/components/ui/CommandBlock";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { page, textLink } from "@/components/ui/styles";
import { pageSeo } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = pageSeo({
  title: "Proof reports in Claude and your terminal",
  path: "/connect",
  description: "Paste one address into Claude and ask for a proof report, or make one with a single curl command. Free, with no account.",
});

const ASKS = [
  "Build a proof report for GitHub octocat.",
  "What should this person get checked next?",
  "Find an open issue that fits what they already know.",
];

export default function ConnectPage() {
  const site = siteUrl();
  return (
    <main className={`${page} min-h-svh`}>
      <TwoToneHeading as="h1" size="title" first="Build a report" second="from Claude or a terminal." />
      <p className="mt-6 text-lede text-ink-muted">The same report as on this site. It is free, needs no account, and reads only public profiles.</p>

      <section aria-labelledby="claude" className="mt-16">
        <h2 id="claude" className="text-3xl">In the Claude app</h2>
        <ol className="mt-5 list-decimal space-y-2 pl-5 marker:text-ink-muted">
          <li>Open Customize, then Connectors.</li>
          <li>Choose Add custom connector.</li>
          <li>Paste this address and add it. There is no sign-in to fill in.</li>
        </ol>
        <div className="mt-5">
          <CommandBlock title="Connector address" commands={[`${site}/mcp`]} />
        </div>
        <p className="mt-8 font-medium">Then ask, for example</p>
        <ul className="mt-3 divide-y divide-rule border-y border-rule">
          {ASKS.map((ask) => (
            <li key={ask} className="py-3.5 text-ink-muted">{ask}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink-muted">Any other app that accepts the address of an MCP server can use the same one.</p>
      </section>

      <section aria-labelledby="claude-code" className="mt-16">
        <h2 id="claude-code" className="text-3xl">In Claude Code</h2>
        <div className="mt-5">
          <CommandBlock title="Add hireox to Claude Code" commands={[`claude mcp add --transport http hireox ${site}/mcp`]} />
        </div>
      </section>

      <section aria-labelledby="terminal" className="mt-16">
        <h2 id="terminal" className="text-3xl">In a terminal</h2>
        <p className="mt-3 text-ink-muted">One line, with nothing to install. Change octocat to a GitHub username.</p>
        <div className="mt-5 flex flex-col gap-4">
          <CommandBlock title="Show the report" commands={[`curl "${site}/proof.md?github=octocat"`]} />
          <CommandBlock title="Save it, with more profiles" commands={[`curl "${site}/proof.md?github=octocat&codeforces=tourist" -o report.md`]} />
        </div>
      </section>

      <section aria-labelledby="download" className="mt-16">
        <h2 id="download" className="text-3xl">With assignments</h2>
        <p className="mt-3 text-ink-muted">
          Starting and checking an <Link href="/assignments" className={textLink}>assignment</Link> uses files on your computer, so it needs the
          downloaded tool and Node 22.13 or newer. It makes reports too.
        </p>
        <div className="mt-5 flex flex-col gap-4">
          <CommandBlock
            title="Download and use it"
            commands={[`curl -O ${site}/hireox.mjs`, "node hireox.mjs report octocat", "node hireox.mjs start agent-loop"]}
          />
          <CommandBlock title="Or give all of it to Claude Code" commands={['claude mcp add hireox-local -- node "$PWD/hireox.mjs" mcp']} />
        </div>
      </section>
    </main>
  );
}
