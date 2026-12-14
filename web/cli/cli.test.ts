// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { ASSIGNMENTS } from "@/lib/proof/assignments";

const root = join(__dirname, "..");
const work = mkdtempSync(join(realpathSync(tmpdir()), "hireox-test-"));
const bundle = join(work, "hireox.mjs");
const run = (...args: string[]) => spawnSync(process.execPath, [bundle, ...args], { cwd: work, encoding: "utf8" });
const check = (folder: string) => JSON.parse(run("check", folder, "--json").stdout);

beforeAll(() => {
  execFileSync(process.execPath, [join(root, "scripts/build-cli.mjs"), bundle]);
});

describe("assignments", () => {
  it.each(ASSIGNMENTS.map((a) => [a.slug, a.checks] as const))("%s fails as given and passes when fixed", (slug, total) => {
    expect(run("start", slug).status).toBe(0);
    const before = check(slug);
    expect(before.checks).toHaveLength(total);
    expect(before.passed).toBeLessThan(total / 2);
    expect(before.unanswered).toHaveLength(3);

    copyFileSync(join(root, "cli/reference", `${slug}.js`), join(work, slug, "src/index.js"));
    const after = check(slug);
    expect(after.checks.filter((c: { passed: boolean }) => !c.passed)).toEqual([]);
    expect(after.passed).toBe(total);
    expect(after.sourceSha256).not.toBe(before.sourceSha256);
    expect(JSON.parse(readFileSync(join(work, slug, "proof.json"), "utf8"))).toEqual(after);
  }, 60_000);

  it("won't write over files that are already there", () => {
    const again = run("start", "agent-loop");
    expect(again.status).toBe(1);
    expect(again.stderr).toContain("already has files in it");
  });

  it("gives every check a result when the code quits, and keeps it away from the computer", () => {
    run("start", "agent-loop", "hostile");
    const target = join(work, "written-by-code");
    writeFileSync(
      join(work, "hostile/src/index.js"),
      `import { writeFileSync } from "node:fs";
       export async function runAgent() {
         try { writeFileSync(${JSON.stringify(target)}, "x"); } catch {}
         process.exit(0);
       }`,
    );
    const proof = check("hostile");
    expect(proof.passed).toBe(0);
    expect(proof.checks).toHaveLength(8);
    expect(existsSync(target)).toBe(false);
  }, 30_000);

  it("explains a wrong folder, a wrong name and a wrong option", () => {
    expect(run("check", "nowhere").stderr).toContain("There is no folder at");
    expect(run("start", "nope").stderr).toContain("Choose one of: webhook-delivery");
    expect(run("report").stderr).toContain("Name at least one profile");
    expect(run("report", "--github", "a b").stderr).toContain("Enter your GitHub username");
    expect(run("report", "a b").stderr).toContain("Enter your GitHub username");
    expect(run("report", "--gitlab", "x").stderr).toContain("--gitlab");
  }, 30_000);
});

describe("MCP server", () => {
  it("lists its tools and runs an assignment from start to check", async () => {
    const client = new Client({ name: "test", version: "1" });
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [bundle, "mcp"], env: { TMPDIR: tmpdir() } }));
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toEqual(["proof_report", "open_work", "list_assignments", "start_assignment", "check_assignment"]);

    const folder = join(work, "by-agent");
    const text = async (name: string, args: Record<string, unknown>) => {
      const result = await client.callTool({ name, arguments: args });
      return { isError: result.isError, text: (result.content as { text: string }[])[0].text };
    };
    expect((await text("start_assignment", { assignment: "ledger-import", folder })).text).toContain("Read README.md first");
    expect((await text("check_assignment", { folder })).text).toContain("0 of 8 checks passed");
    expect(await text("start_assignment", { assignment: "ledger-import", folder })).toMatchObject({ isError: true });
    expect(await text("proof_report", {})).toEqual({ isError: true, text: "Give at least one profile name." });
    await client.close();
  }, 60_000);
});
