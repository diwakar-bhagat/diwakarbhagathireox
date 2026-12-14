import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "@/lib/proof/mcp";
import { webEnv } from "@/lib/proof/web-env";
import { siteUrl } from "@/lib/site";

// Codeforces allows one request every two seconds, so a report can need three of them in a row.
export const maxDuration = 60;

// Anyone may call it and it only reads public pages, so a page on another site may use it too.
const OPEN = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, authorization, mcp-protocol-version, mcp-session-id",
};

// Every request stands alone: there is nothing to remember between two of them.
export async function POST(request: Request): Promise<Response> {
  const base = siteUrl();
  const server = createServer(webEnv(), {
    next: "open_work for something to get merged, or list_assignments for something to build.",
    reportNote: (handles) => `Open or share it: ${base}/proof?${new URLSearchParams(handles)}`,
    assignmentNote: `To start one, open ${base}/assignments/ followed by its name. It runs on the person's own computer.`,
  });
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  const response = await transport.handleRequest(request);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(OPEN)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}

// A person who opens the address gets the page that explains it. A program learns that only POST works.
export function GET(request: Request): Response {
  if (request.headers.get("accept")?.includes("text/html")) return Response.redirect(`${siteUrl()}/connect`, 307);
  return new Response("This address answers MCP requests sent with POST.\n", { status: 405, headers: { ...OPEN, allow: "POST, OPTIONS" } });
}

export const OPTIONS = () => new Response(null, { status: 204, headers: OPEN });
