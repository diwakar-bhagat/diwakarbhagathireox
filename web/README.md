# hireox web

Next.js app for hireox.in. Routes it doesn't own are proxied to the legacy Vite client (`LEGACY_CLIENT_ORIGIN`). Rules: `../CLAUDE.md`.

```bash
cp .env.example .env.local
npm run dev
```

## The command-line tool and MCP server

`npm run build:cli` bundles `cli/` into `public/hireox.mjs`, one file with nothing to install. The site serves it at `/hireox.mjs`. `npm run dev` and `npm run build` run it first.

```bash
node public/hireox.mjs help
node public/hireox.mjs report --github octocat
claude mcp add hireox -- node "$PWD/public/hireox.mjs" mcp
```

An assignment is a folder in `cli/assignments/`, its checks in `cli/checks/`, an entry in `lib/proof/assignments.ts` and an answer in `cli/reference/` that `cli/cli.test.ts` uses to prove the checks can be passed. The repository is public, so the answers are too.

Set `GITHUB_TOKEN` on the server, with no scopes. Without it GitHub allows 60 requests an hour for the whole site.

## The coin

The logo is a 3D model, built from the strokes in `components/site/Logo.tsx`. After changing them, with Blender 4.5 installed:

```bash
npm run build:coin
```

It rewrites `components/coin/coin.bin`. Set `BLENDER` if Blender isn't in `/Applications`.
