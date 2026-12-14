import type { ProofReport } from "./types";

// Written to show the layout. Every place this appears says it is a sample, and its lines aren't links.
export const SAMPLE_PROOF: ProofReport = {
  generatedAt: "2026-12-14T00:00:00.000Z",
  sources: [
    {
      source: "github",
      handle: "sample",
      url: "",
      status: "ok",
      facts: [
        { label: "Changes merged by other people", value: "1" },
        { label: "Own public projects", value: "6" },
      ],
      evidence: [
        { strength: "reviewed", source: "github", title: "Return 409 when a project name is taken", detail: "Merged into a project they don't run", url: "", date: "2026-11-20" },
        { strength: "published", source: "github", title: "campus-mess-menu", detail: "Weekly menu with allergy filters", url: "", date: "2026-10-02" },
        { strength: "published", source: "github", title: "tiny-queue", detail: "A job queue on SQLite", url: "", date: "2026-08-17" },
      ],
    },
    {
      source: "codeforces",
      handle: "sample",
      url: "",
      status: "ok",
      facts: [{ label: "Highest rating", value: "1412 (specialist)" }],
      evidence: [
        { strength: "judged", source: "codeforces", title: "Highest contest rating 1412 (specialist)", detail: "From 14 rated contests", url: "" },
      ],
    },
  ],
  gaps: [],
};
