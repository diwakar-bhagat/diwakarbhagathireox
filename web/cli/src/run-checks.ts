import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import agentLoop from "../checks/agent-loop.js";
import ledgerImport from "../checks/ledger-import.js";
import webhookDelivery from "../checks/webhook-delivery.js";

// Each assignment exports different functions, so a check only knows its own.
type Check = { name: string; run: (code: never) => unknown };

export const CHECKS: Record<string, Check[]> = {
  "webhook-delivery": webhookDelivery,
  "agent-loop": agentLoop,
  "ledger-import": ledgerImport,
};

const CHECK_MS = 5_000;

const reasonOf = (error: unknown) => (error instanceof Error ? error.message : String(error)).split("\n").slice(0, 12).join("\n");

export async function runInChild(slug: string, dir: string, out: string) {
  const checks = CHECKS[slug];
  const done = new Set<string>();
  const record = (name: string, reason?: string) => {
    done.add(name);
    appendFileSync(out, `${JSON.stringify({ name, passed: reason === undefined, reason })}\n`);
  };
  // Code that exits early, or never finishes, still leaves a line for every check.
  process.on("exit", () => checks.filter((c) => !done.has(c.name)).forEach((c) => record(c.name, "The program stopped before this check finished.")));

  let code: unknown;
  try {
    code = await import(pathToFileURL(join(dir, "src", "index.js")).href);
  } catch (error) {
    checks.forEach((c) => record(c.name, `src/index.js couldn't be loaded: ${reasonOf(error)}`));
    return;
  }
  for (const check of checks) {
    let timer: NodeJS.Timeout | undefined;
    const tooLong = new Promise((_, fail) => {
      timer = setTimeout(() => fail(new Error(`No answer after ${CHECK_MS / 1000} seconds.`)), CHECK_MS);
    });
    try {
      await Promise.race([(async () => check.run(code as never))(), tooLong]);
      record(check.name);
    } catch (error) {
      record(check.name, reasonOf(error));
    } finally {
      clearTimeout(timer);
    }
  }
  process.exit(0);
}
