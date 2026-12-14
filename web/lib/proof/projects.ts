// Open-source companies from Y Combinator's public directory (https://yc-oss.github.io), each repository
// checked on 2026-12-14: public, not archived, pushed to in the last month. None of them work with hireox.
export const YC_PROJECTS = [
  { name: "Mastra", batch: "W25", repo: "mastra-ai/mastra" },
  { name: "Browser Use", batch: "W25", repo: "browser-use/browser-use" },
  { name: "Confident AI", batch: "W25", repo: "confident-ai/deepeval" },
  { name: "Mentra", batch: "W25", repo: "Mentra-Community/MentraOS" },
  { name: "Cua", batch: "P25", repo: "trycua/cua" },
  { name: "Better Auth", batch: "P25", repo: "better-auth/better-auth" },
  { name: "HelixDB", batch: "P25", repo: "HelixDB/helix-db" },
  { name: "nao Labs", batch: "P25", repo: "getnao/nao" },
  { name: "Pangolin", batch: "S25", repo: "fosrl/pangolin" },
  { name: "stagewise", batch: "S25", repo: "stagewise-io/stagewise" },
  { name: "Modelence", batch: "S25", repo: "modelence/modelence" },
  { name: "traceroot", batch: "S25", repo: "traceroot-ai/traceroot" },
  { name: "Cactus Compute", batch: "S25", repo: "cactus-compute/cactus" },
  { name: "Epicenter", batch: "S25", repo: "EpicenterHQ/epicenter" },
  { name: "Manufact", batch: "S25", repo: "mcp-use/mcp-use" },
  { name: "Sourcebot", batch: "F25", repo: "sourcebot-dev/sourcebot" },
  { name: "Expected Parrot", batch: "F25", repo: "expectedparrot/edsl" },
  { name: "OneCLI", batch: "S26", repo: "onecli/onecli" },
] as const;

// Places outside hireox where the work happens.
export const WORK_PLACES = [
  { name: "GitHub", does: "good first issues", url: "https://github.com/topics/good-first-issue" },
  { name: "Hacker News", does: "who is hiring", url: "https://news.ycombinator.com/submitted?id=whoishiring" },
  { name: "Lobsters", does: "job threads", url: "https://lobste.rs/t/job" },
  { name: "Stack Overflow", does: "unanswered questions", url: "https://stackoverflow.com/unanswered" },
  { name: "Google Summer of Code", does: "2026 organisations", url: "https://summerofcode.withgoogle.com/programs/2026/organizations" },
  { name: "Codeforces", does: "contests", url: "https://codeforces.com/contests" },
  { name: "LeetCode", does: "weekly contests", url: "https://leetcode.com/contest/" },
] as const;

// Each one's own mark, in public/logos: the project's picture on GitHub, or the place's site icon. Fetched 2026-12-14.
export const logoOf = (name: string): string => `/logos/${name.toLowerCase().replaceAll(" ", "-")}.webp`;
