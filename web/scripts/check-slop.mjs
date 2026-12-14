import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const BANNED = [
  "ai-powered", "revolutionary", "seamless", "seamlessly", "unlock", "supercharge",
  "leverage", "next-level", "game-changer", "game changer", "cutting-edge", "elevate",
  "empower", "effortless", "effortlessly", "fast-paced world", "cooked by",
];
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const BANNED_RE = new RegExp(`(?<![\\w-])(${BANNED.map(escape).join("|")})(?![\\w-])`, "gi");
const ARBITRARY_RE = /-\[(#[0-9a-fA-F]{3,8}|\d+(\.\d+)?(px|rem|em))\]/g;
const HEX_RE = /#[0-9a-fA-F]{3,8}\b/g;
const DECORATIVE_RE = /backdrop-blur|bg-gradient-|bg-linear-|bg-radial-|bg-conic-|linear-gradient\(|radial-gradient\(|conic-gradient\(/g;
const EMOJI_RE = /(?![©®™])\p{Extended_Pictographic}/gu;
const ANY_RE = /(:\s*any\b|\bas any\b)/g;
// The name is written hireox everywhere, even at the start of a sentence.
const BRAND_RE = /\bhire[ -]?ox\b/gi;
const MAX_LINES = 400;

const SCAN_DIRS = ["app", "components", "lib", "content"];
const EXTENSIONS = new Set([".ts", ".tsx", ".css", ".json", ".md"]);
// Captured real data, validated by zod and never hand-edited.
const SKIP_FILES = new Set(["content/sample-report.json"]);

export function scanText(filePath, text) {
  const findings = [];
  const add = (line, rule, match) => findings.push({ file: filePath, line, rule, match });
  const path = filePath.replace(/\\/g, "/");
  const isTokens = path.endsWith("app/tokens.css");
  // The one place decorative effects may live. Each block there states its reason.
  const isEffects = path.endsWith("app/effects.css");
  const lines = text.split("\n");

  lines.forEach((content, i) => {
    const line = i + 1;
    for (const m of content.matchAll(BANNED_RE)) add(line, "banned-word", m[0]);
    const withoutArbitrary = content.replace(ARBITRARY_RE, (m) => {
      add(line, "arbitrary-value", m);
      return "";
    });
    if (!isTokens) for (const m of withoutArbitrary.matchAll(HEX_RE)) add(line, "raw-hex", m[0]);
    if (!isEffects) for (const m of content.matchAll(DECORATIVE_RE)) add(line, "decorative-effect", m[0]);
    for (const m of content.matchAll(EMOJI_RE)) add(line, "emoji", m[0]);
    for (const m of content.matchAll(BRAND_RE)) if (m[0] !== "hireox") add(line, "brand-name", m[0]);
    if (content.includes("console.log(")) add(line, "console-log", "console.log(");
    if (!content.includes("// any:")) for (const m of content.matchAll(ANY_RE)) add(line, "any-type", m[0].trim());
  });

  const lineCount = text.endsWith("\n") ? lines.length - 1 : lines.length;
  if (lineCount > MAX_LINES) add(MAX_LINES + 1, "file-too-long", `${lineCount} lines`);
  return findings;
}

function walk(dir) {
  let out = [];
  let entries;
  try {
    entries = readdirSync(dir);
  } catch (error) {
    if (error.code === "ENOENT") return out;
    throw error;
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

export function scanDir(webRoot) {
  const findings = [];
  for (const dir of SCAN_DIRS) {
    for (const full of walk(join(webRoot, dir))) {
      const rel = relative(webRoot, full).replace(/\\/g, "/");
      if (!EXTENSIONS.has(extname(full)) || /\.test\./.test(rel) || SKIP_FILES.has(rel)) continue;
      findings.push(...scanText(rel, readFileSync(full, "utf8")));
    }
  }
  return findings;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const findings = scanDir(root);
  for (const f of findings) process.stdout.write(`${f.file}:${f.line} ${f.rule} "${f.match}"\n`);
  if (findings.length) {
    process.stdout.write(`\n${findings.length} slop finding(s). See CLAUDE.md, Principle 0.\n`);
    process.exit(1);
  }
  process.stdout.write("check:slop clean\n");
}
