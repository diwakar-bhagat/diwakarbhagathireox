import { CommandBlock } from "@/components/ui/CommandBlock";
import { TwoToneHeading } from "@/components/ui/TwoToneHeading";
import { section } from "@/components/ui/styles";
import { ASSIGNMENTS } from "@/lib/proof/assignments";
import { siteUrl } from "@/lib/site";

export function Assignments() {
  return (
    <section id="assignments" data-orb="off" aria-labelledby="assignments-heading" className={section}>
      <TwoToneHeading id="assignments-heading" size="statement" first="Three small codebases," second="each with real faults." className="fx-arrive" />
      <p className="mt-6 max-w-2xl text-lede text-ink-muted">
        Pick one when you have nothing to show yet. Use your own editor and any AI tools you like. The checks
        run your code, and you explain what you changed.
      </p>
      <ul className="mt-12 divide-y divide-rule border-y border-rule">
        {ASSIGNMENTS.map((a) => (
          <li key={a.slug} className="grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_auto] md:items-baseline">
            <div>
              <h3 className="text-2xl">{a.title}</h3>
              <p className="mt-1.5 max-w-2xl text-ink-muted">{a.summary}</p>
            </div>
            <p className="text-sm text-ink-muted tabular-nums md:text-right">
              {a.role} · {a.minutes} min · {a.checks} checks
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-12 grid gap-4 lg:grid-cols-2">
        <CommandBlock
          title="In a terminal"
          commands={[
            `curl -O ${siteUrl()}/hireox.mjs`,
            "node hireox.mjs start agent-loop",
            "node hireox.mjs check agent-loop",
          ]}
        />
        <CommandBlock
          title="In Claude Code, over MCP"
          commands={[
            `curl -O ${siteUrl()}/hireox.mjs`,
            'claude mcp add hireox -- node "$PWD/hireox.mjs" mcp',
          ]}
        />
      </div>
      <p className="mt-4 text-sm text-ink-muted">
        Needs Node 22.13 or newer. The same file reads your profiles and lists open work, and any agent that speaks MCP
        can use it.
      </p>
    </section>
  );
}
