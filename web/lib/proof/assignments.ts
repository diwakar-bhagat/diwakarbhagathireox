export type Assignment = { slug: string; title: string; role: string; summary: string; minutes: number; checks: number };

export const ASSIGNMENTS: readonly Assignment[] = [
  {
    slug: "webhook-delivery",
    title: "Deliver every webhook exactly once",
    role: "Backend",
    summary: "The sender gives up too early, retries what it shouldn't and sends some events twice.",
    minutes: 90,
    checks: 8,
  },
  {
    slug: "agent-loop",
    title: "Fix an agent that won't stop",
    role: "AI engineering",
    summary: "A small agent harness crashes on tool errors, floods its own context and repeats itself.",
    minutes: 90,
    checks: 8,
  },
  {
    slug: "ledger-import",
    title: "Import a ledger without losing a paisa",
    role: "Data",
    summary: "The importer rounds money, breaks on quoted commas and slows down on large files.",
    minutes: 60,
    checks: 8,
  },
];

export const getAssignment = (slug: string) => ASSIGNMENTS.find((a) => a.slug === slug);
