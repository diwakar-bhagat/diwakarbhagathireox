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

The logo is a steel coin with an engraving struck into both faces. Its light and shadow are worked out in `components/coin/shaders.ts` from two pictures, `volume.webp` (the shape) and `lines.webp` (the engraver's lines). To sculpt them again you need numpy, ffmpeg and the engraving, which isn't in this repository:

```bash
python3 tools/coin/relief.py <engraving>
```

After any change to the relief, the shader or the light, take the still pictures and icons again:

```bash
npm run build:coin
```

`tools/coin/studio.py` renders `studio.webp`, the room the steel mirrors, with Blender 4.5.
