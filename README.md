<p align="center">
  <a href="https://hireox.in"><img src=".github/readme/hero.svg" width="100%" alt="hireox. Show your work before the interview. A steel coin engraved with a many-armed Hermes tumbles above the names of open-source projects to contribute to."></a>
</p>

<p align="center">
  <a href="https://hireox.in"><b>hireox.in</b></a> ·
  <a href="#try-it-in-a-minute">Try it</a> ·
  <a href="#assignments">Assignments</a> ·
  <a href="#use-it-from-claude-code">MCP</a> ·
  <a href="#run-the-site">Run the site</a>
</p>

**hireox** reads your public GitHub, Codeforces, LeetCode and Stack Overflow and builds a report where every line links to its source. Evidence is sorted by who checked it, and there is never one overall score.

| Who checked it | What counts |
| --- | --- |
| **Someone else approved it** | A maintainer merged your change, or the person who asked accepted your answer |
| **A judge ran it** | Your code passed tests you didn't write |
| **You published it** | The code is public, and nobody has checked it yet |

Where the report finds a gap, it points to real work: an assignment with checks, or an open issue in someone else's project.

<p align="center">
  <img src=".github/readme/terminal.svg" width="820" alt="The agent-loop assignment in a terminal, going from 1 of 8 checks passed to 8 of 8.">
</p>

## Try it in a minute

One line, with nothing to install:

```bash
curl "https://hireox.in/proof.md?github=octocat"
```

For assignments, download the tool. It is one file and needs Node 22.13 or newer:

```bash
curl -O https://hireox.in/hireox.mjs
node hireox.mjs report octocat
```

| Command | What it does |
| --- | --- |
| `report` | Builds the proof report from your public names |
| `work` | Lists open issues nobody has taken in open-source YC projects |
| `list` | Lists the assignments |
| `start agent-loop` | Puts an assignment in a new folder |
| `check agent-loop` | Runs its checks and writes `proof.json` |

## Assignments

Broken code, eight checks each, and three questions to answer in your own words. Any AI tool is allowed.

| Assignment | Role | Time |
| --- | --- | --- |
| **Deliver every webhook exactly once** (`webhook-delivery`) | Backend | 90 min |
| **Fix an agent that won't stop** (`agent-loop`) | AI engineering | 90 min |
| **Import a ledger without losing a paisa** (`ledger-import`) | Data | 60 min |

You run the checks on your own computer, so `proof.json` alone proves little. Push the folder to a public repository, where anyone can run the same checks.

## Use it from Claude

In the Claude app, add `https://hireox.in/mcp` as a custom connector. In Claude Code:

```bash
claude mcp add --transport http hireox https://hireox.in/mcp
```

Then ask for a proof report. It has `proof_report`, `open_work` and `list_assignments`. To start and check assignments from Claude Code too, give it the downloaded tool:

```bash
claude mcp add hireox-local -- node "$PWD/hireox.mjs" mcp
```

Every way to connect: [hireox.in/connect](https://hireox.in/connect)

## How it fits together

```mermaid
flowchart LR
  G[GitHub] --> P
  C[Codeforces] --> P
  L[LeetCode] --> P
  S[Stack Overflow] --> P
  P["web/lib/proof<br/>one set of rules"] --> W[hireox.in]
  P --> T[Command line]
  P --> M[MCP server]
```

| Folder | What's in it |
| --- | --- |
| [`web/`](web) | The site, the command-line tool and the MCP server. Next.js and TypeScript |
| [`server/`](server) | API for practice interviews. Express and MongoDB |
| [`client/`](client) | The earlier site, being retired. It still serves sign-in, interviews and pricing |

## Run the site

```bash
cd web
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000. Set `GITHUB_TOKEN` to a token with no scopes: without one, GitHub allows 60 requests an hour.

## Contribute

Read [`CLAUDE.md`](CLAUDE.md) for the rules and [`DESIGN.md`](DESIGN.md) for how things look, then run these in `web/` before opening a pull request:

```bash
npm run check:slop && npm run lint && npm test && npm run build
```

None of the projects named above work with hireox. They are open source, and their issues are open to anyone.
