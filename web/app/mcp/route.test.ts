// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { GET, POST } from "./route";
import { GET as proofText } from "../proof.md/route";

const ADDRESS = "https://hireox.in/mcp";
const json = (body: unknown) => new Response(JSON.stringify(body));

// The profile sites, as far as these tests need them.
beforeEach(() =>
  vi.stubGlobal("fetch", async (url: string) =>
    url.includes("/search/")
      ? json({ total_count: 0, items: [] })
      : url.includes("/repos")
        ? json([])
        : json({ login: "ada", html_url: "https://github.com/ada", created_at: "2020-01-01T00:00:00Z" }),
  ),
);
afterEach(() => vi.unstubAllGlobals());

async function connect() {
  const client = new Client({ name: "test", version: "1" });
  const call = async (url: string | URL, init?: RequestInit) => {
    const request = new Request(url, init);
    return request.method === "POST" ? POST(request) : GET(request);
  };
  await client.connect(new StreamableHTTPClientTransport(new URL(ADDRESS), { fetch: call }));
  return client;
}
const words = (result: unknown) => (result as { content: { text: string }[] }).content[0].text;

describe("the MCP server at /mcp", () => {
  it("offers only tools that read", async () => {
    const { tools } = await (await connect()).listTools();
    expect(tools.map((t) => t.name)).toEqual(["proof_report", "open_work", "list_assignments"]);
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true);
  });

  it("builds a report and links to it on the site", async () => {
    const result = await (await connect()).callTool({ name: "proof_report", arguments: { github: "ada" } });
    expect(words(result)).toContain("On GitHub since: 2020");
    expect(words(result)).toContain("https://hireox.in/proof?github=ada");
  });

  it("explains a missing or wrong name", async () => {
    const client = await connect();
    expect(await client.callTool({ name: "proof_report", arguments: {} })).toMatchObject({ isError: true });
    expect(words(await client.callTool({ name: "proof_report", arguments: { github: "a b" } }))).toContain("Enter your GitHub username");
  });

  it("sends a person to the page that explains it, and tells a program to use POST", () => {
    const visit = GET(new Request(ADDRESS, { headers: { accept: "text/html" } }));
    expect([visit.status, visit.headers.get("location")]).toEqual([307, "https://hireox.in/connect"]);
    expect(GET(new Request(ADDRESS, { headers: { accept: "text/event-stream" } })).status).toBe(405);
  });
});

describe("the report as text at /proof.md", () => {
  const ask = (query: string) => proofText(new Request(`https://hireox.in/proof.md${query}`));

  it("returns the report and keeps it out of search results", async () => {
    const response = await ask("?github=ada");
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    expect(await response.text()).toContain("# Proof report");
  });

  it("shows how to ask when the name is missing or wrong", async () => {
    const empty = await ask("");
    expect(empty.status).toBe(400);
    expect(await empty.text()).toContain("proof.md?github=octocat");
    expect((await ask("?github=a%20b")).status).toBe(400);
  });
});
