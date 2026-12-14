import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ASSIGNMENTS } from "../../lib/proof/assignments";
import { createServer, refuse, say } from "../../lib/proof/mcp";
import { UserError, checkAssignment, startAssignment } from "./assignments";
import { env } from "./env";
import { proofText } from "./text";

async function guard(run: () => Promise<string> | string) {
  try {
    return say(await run());
  } catch (error) {
    if (error instanceof UserError) return refuse(error.message);
    throw error;
  }
}

// Everything the server at hireox.in/mcp does, and the two tools that need your own files.
export async function serve() {
  const server = createServer(env, { next: "open_work for something to get merged, or start_assignment and check_assignment." });

  server.registerTool(
    "start_assignment",
    {
      title: "Start an assignment",
      description: "Writes an assignment into a new or empty folder. The rules are in its README.md.",
      inputSchema: {
        assignment: z.enum(ASSIGNMENTS.map((a) => a.slug) as [string, ...string[]]),
        folder: z.string().describe("Full path of a new or empty folder"),
      },
      annotations: { destructiveHint: false, idempotentHint: false },
    },
    ({ assignment, folder }) => guard(() => `Created ${startAssignment(assignment, folder)}. Read README.md first.`),
  );

  server.registerTool(
    "check_assignment",
    {
      title: "Check an assignment",
      description: "Runs the code in an assignment folder against its checks and writes proof.json there.",
      inputSchema: { folder: z.string().describe("Full path of the assignment folder") },
      annotations: { destructiveHint: false, idempotentHint: true },
    },
    ({ folder }) => guard(async () => proofText(await checkAssignment(folder))),
  );

  await server.connect(new StdioServerTransport());
}
