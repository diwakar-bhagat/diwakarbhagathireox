// Bundles the command-line tool into one file with nothing to install. The site serves it from /hireox.mjs.
import { build } from "esbuild";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const assignments = join(root, "cli/assignments");
const templates = {};
for (const slug of readdirSync(assignments)) {
  const dir = join(assignments, slug);
  templates[slug] = Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name))
      .sort()
      .map((path) => [relative(dir, path).replaceAll("\\", "/"), readFileSync(path, "utf8")]),
  );
}

await build({
  entryPoints: [join(root, "cli/src/main.ts")],
  outfile: process.argv[2] ?? join(root, "public/hireox.mjs"),
  bundle: true,
  platform: "node",
  target: "node22.13",
  format: "esm",
  minify: true,
  define: { __TEMPLATES__: JSON.stringify(templates) },
  banner: {
    js: '#!/usr/bin/env node\nimport { createRequire as __hireoxRequire } from "node:module";\nconst require = __hireoxRequire(import.meta.url);',
  },
  logLevel: "warning",
});
