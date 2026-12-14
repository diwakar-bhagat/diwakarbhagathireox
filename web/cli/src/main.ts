import { parseArgs } from "node:util";
import { readHandles } from "../../lib/proof/handles";
import { toMarkdown } from "../../lib/proof/markdown";
import { findOpenWork } from "../../lib/proof/openwork";
import { buildReport } from "../../lib/proof/report";
import { assignmentList, workText } from "../../lib/proof/text";
import { UserError, checkAssignment, startAssignment } from "./assignments";
import { env } from "./env";
import { runInChild } from "./run-checks";
import { HELP, proofText } from "./text";

const print = (text: string) => process.stdout.write(`${text.trimEnd()}\n`);
const json = (value: unknown) => JSON.stringify(value, null, 2);

function readArgs() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        github: { type: "string" },
        codeforces: { type: "string" },
        leetcode: { type: "string" },
        stackoverflow: { type: "string" },
        json: { type: "boolean" },
        help: { type: "boolean", short: "h" },
      },
    });
  } catch (error) {
    throw new UserError(`${(error as Error).message}\n\n${HELP}`);
  }
}

async function main() {
  const { values, positionals } = readArgs();
  const [command = "help", ...rest] = values.help ? ["help"] : positionals;
  switch (command) {
    case "report": {
      const { handles, errors } = readHandles({ ...values, github: values.github ?? rest[0] });
      const problems = Object.values(errors);
      if (problems.length > 0) throw new UserError(problems.join("\n"));
      if (Object.keys(handles).length === 0) throw new UserError("Name at least one profile, for example: report octocat");
      const report = await buildReport(handles, env);
      return print(values.json ? json(report) : toMarkdown(report));
    }
    case "work": {
      const work = await findOpenWork(env);
      if (work.status !== "ok") process.exitCode = 1;
      return print(values.json ? json(work) : workText(work));
    }
    case "list":
      return print(assignmentList());
    case "start": {
      if (!rest[0]) throw new UserError(`Name an assignment:\n\n${assignmentList()}`);
      const dir = startAssignment(rest[0], rest[1]);
      return print(`Created ${dir}\n\nRead README.md, fix src/index.js, answer ANSWERS.md. Commit as you go.\nUse any AI tools you like. Then run "check" on the folder.`);
    }
    case "check": {
      const proof = await checkAssignment(rest[0]);
      if (proof.passed < proof.total) process.exitCode = 1;
      return print(values.json ? json(proof) : proofText(proof));
    }
    case "mcp":
      return (await import("./mcp")).serve();
    case "__run":
      return runInChild(rest[0], rest[1], rest[2]);
    case "help":
      return print(HELP);
    default:
      throw new UserError(`There is no command called ${command}.\n\n${HELP}`);
  }
}

main().catch((error) => {
  if (!(error instanceof UserError)) throw error;
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
