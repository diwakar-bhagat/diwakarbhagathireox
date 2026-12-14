export const SOURCES = ["github", "codeforces", "leetcode", "stackoverflow"] as const;
export type Source = (typeof SOURCES)[number];
export type Handles = Partial<Record<Source, string>>;

export const SOURCE_NAMES: Record<Source, string> = {
  github: "GitHub",
  codeforces: "Codeforces",
  leetcode: "LeetCode",
  stackoverflow: "Stack Overflow",
};

// Who checked the work, strongest first.
export const STRENGTHS = ["reviewed", "judged", "published"] as const;
export type Strength = (typeof STRENGTHS)[number];

export const STRENGTH_COPY: Record<Strength, { title: string; body: string }> = {
  reviewed: {
    title: "Someone else approved it",
    body: "A maintainer merged the change, or the person who asked accepted the answer.",
  },
  judged: {
    title: "A judge ran it",
    body: "The code passed tests its author didn't write.",
  },
  published: {
    title: "You published it",
    body: "The code is public, so anyone can read it. Nobody has checked it yet.",
  },
};

export type Evidence = {
  strength: Strength;
  source: Source;
  title: string;
  detail: string;
  url: string;
  date?: string;
};

export type Fact = { label: string; value: string };
export type SourceStatus = "ok" | "not_found" | "limited" | "unavailable";
export type SourceResult = {
  source: Source;
  handle: string;
  url: string;
  status: SourceStatus;
  facts: Fact[];
  evidence: Evidence[];
};

export type Gap = { id: "public-code" | "outside-review" | "judged"; title: string; body: string; next: "assignment" | "open-work" };
export type ProofReport = { generatedAt: string; sources: SourceResult[]; gaps: Gap[] };

export type ProofEnv = {
  fetch: (url: string, init?: RequestInit) => Promise<Response>;
  wait: (ms: number) => Promise<void>;
  githubToken?: string;
  onError?: (source: Source, error: unknown) => void;
};
