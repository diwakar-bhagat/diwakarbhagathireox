import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { ASSIGNMENTS, getAssignment } from "../../lib/proof/assignments";
import { CHECKS } from "./run-checks";

declare const __TEMPLATES__: Record<string, Record<string, string>>;

export class UserError extends Error {}

const MARK = "hireox.json";
const PROOF = "proof.json";
const LIMIT_MS = 60_000;

const markSchema = z.object({ assignment: z.string(), startedAt: z.string() });
const lineSchema = z.object({ name: z.string(), passed: z.boolean(), reason: z.string().optional() });
export type CheckLine = z.infer<typeof lineSchema>;

export type Proof = {
  assignment: string;
  title: string;
  startedAt: string;
  checkedAt: string;
  passed: number;
  total: number;
  checks: CheckLine[];
  unanswered: string[];
  commits: number;
  sourceSha256: string;
};

export function startAssignment(slug: string, target = slug, now = new Date()): string {
  const files = __TEMPLATES__[slug];
  if (!files) throw new UserError(`There is no assignment called ${slug}. Choose one of: ${ASSIGNMENTS.map((a) => a.slug).join(", ")}.`);
  const dir = resolve(target);
  if (existsSync(dir) && readdirSync(dir).length > 0) throw new UserError(`${dir} already has files in it. Choose an empty folder.`);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  writeFileSync(join(dir, MARK), `${JSON.stringify({ assignment: slug, startedAt: now.toISOString() }, null, 2)}\n`);
  return dir;
}

function readMark(dir: string) {
  const path = join(dir, MARK);
  if (!existsSync(path)) throw new UserError(`${dir} isn't a hireox assignment. Run this in the folder that "start" created.`);
  const mark = markSchema.safeParse(parseJson(readFileSync(path, "utf8")));
  const assignment = mark.success ? getAssignment(mark.data.assignment) : undefined;
  if (!mark.success || !assignment) throw new UserError(`${path} was changed and can't be read. Start the assignment again in a new folder.`);
  return { assignment, startedAt: mark.data.startedAt };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) return undefined;
    throw error;
  }
}

// Runs in its own process that can read the assignment but can't write to it, start programs or see
// this process's environment, because the person checking may not be the person who wrote the code.
function runChecks(slug: string, dir: string): Promise<CheckLine[]> {
  const work = mkdtempSync(join(realpathSync(tmpdir()), "hireox-"));
  const out = join(work, "results");
  writeFileSync(out, "");
  const self = realpathSync(fileURLToPath(import.meta.url));
  const child = spawn(
    process.execPath,
    ["--permission", `--allow-fs-read=${dir}`, `--allow-fs-read=${self}`, `--allow-fs-read=${out}`, `--allow-fs-write=${out}`, self, "__run", slug, dir, out],
    { cwd: dir, env: { NODE_ENV: "test" }, stdio: "ignore", timeout: LIMIT_MS, killSignal: "SIGKILL" },
  );
  return new Promise((done, fail) => {
    child.on("error", fail);
    child.on("close", () => {
      const lines = readFileSync(out, "utf8").split("\n").filter(Boolean);
      rmSync(work, { recursive: true });
      const results = new Map(lines.map((line) => lineSchema.parse(JSON.parse(line))).map((line) => [line.name, line]));
      const stopped = { passed: false, reason: `Stopped after ${LIMIT_MS / 1000} seconds. Look for a loop that never ends.` };
      done(CHECKS[slug].map(({ name }) => results.get(name) ?? { name, ...stopped }));
    });
  });
}

function unanswered(dir: string): string[] {
  const path = join(dir, "ANSWERS.md");
  if (!existsSync(path)) return ["ANSWERS.md is missing"];
  return readFileSync(path, "utf8")
    .split(/^## /m)
    .slice(1)
    .map((part) => part.split("\n"))
    .filter(([, ...answer]) => answer.join("").trim() === "")
    .map(([question]) => question.trim());
}

function hashSource(dir: string): string {
  const hash = createHash("sha256");
  const files = readdirSync(join(dir, "src"), { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  for (const path of files.map((f) => join(f.parentPath, f.name)).sort()) {
    hash.update(path.slice(dir.length).replaceAll("\\", "/")).update("\0").update(readFileSync(path)).update("\0");
  }
  return hash.digest("hex");
}

function countCommits(dir: string): number {
  const git = spawnSync("git", ["-C", dir, "rev-list", "--count", "HEAD", "--", "."], { encoding: "utf8" });
  return git.status === 0 ? Number(git.stdout.trim()) : 0;
}

export async function checkAssignment(target = ".", now = new Date()): Promise<Proof> {
  if (!existsSync(target)) throw new UserError(`There is no folder at ${resolve(target)}.`);
  const dir = realpathSync(target);
  const { assignment, startedAt } = readMark(dir);
  if (!existsSync(join(dir, "src", "index.js"))) throw new UserError(`${join(dir, "src", "index.js")} is missing.`);

  const checks = await runChecks(assignment.slug, dir);
  const proof: Proof = {
    assignment: assignment.slug,
    title: assignment.title,
    startedAt,
    checkedAt: now.toISOString(),
    passed: checks.filter((c) => c.passed).length,
    total: assignment.checks,
    checks,
    unanswered: unanswered(dir),
    commits: countCommits(dir),
    sourceSha256: hashSource(dir),
  };
  writeFileSync(join(dir, PROOF), `${JSON.stringify(proof, null, 2)}\n`);
  return proof;
}
