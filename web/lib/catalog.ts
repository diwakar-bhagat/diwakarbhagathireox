// Values here mirror the server. catalog.test.ts fails if they drift.
export type InterviewMode = "HR" | "Technical";

export type Round = {
  slug: "hr" | "technical";
  mode: InterviewMode;
  name: string;
  summary: string;
  covers: string;
  tarsDoes: readonly [string, string, string];
  sampleQuestion: string;
};

export const ROUNDS: readonly Round[] = [
  {
    slug: "hr",
    mode: "HR",
    name: "HR round",
    summary: "Behavioural questions about how you work with people, handle pressure and make decisions.",
    covers: "How you work with people and make decisions.",
    tarsDoes: [
      "Asks about situations from your resume and past roles.",
      "Asks for a specific example when an answer stays general.",
      "Scores how clearly you structure each story.",
    ],
    sampleQuestion:
      "Tell me about a time a project you owned slipped. What did you tell your manager, and when?",
  },
  {
    slug: "technical",
    mode: "Technical",
    name: "Technical round",
    summary: "Technical questions for the role you pick, starting from the projects on your resume.",
    covers: "The stack and projects on your resume.",
    tarsDoes: [
      "Starts from the stack and projects on your resume.",
      "Raises the difficulty when you answer well, and asks about trade-offs when you skip them.",
      "Scores depth, correctness and how clearly you explain it.",
    ],
    sampleQuestion:
      "Your resume says you cut API latency by 40%. Where was the time going, and how did you find it?",
  },
];

export const INTERVIEW_FACTS = {
  questionCount: 5,
  answerSecondsMin: 60,
  answerSecondsMax: 120,
  freeInterviews: 2,
  passInterviewsPerDay: 10,
} as const;

export const PASSES = [
  { id: "day", name: "Day pass", amount: 99, days: 1, for: "For an interview tomorrow." },
  { id: "week", name: "Week pass", amount: 499, days: 7, for: "For a full interview loop." },
  { id: "month", name: "Month pass", amount: 999, days: 30, for: "For a whole job search." },
] as const;

export const formatRupees = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

export function getRound(slug: string): Round | undefined {
  return ROUNDS.find((r) => r.slug === slug);
}

export function formatRoundFacts(): string {
  const f = INTERVIEW_FACTS;
  return `${f.questionCount} questions · ${f.answerSecondsMin}–${f.answerSecondsMax} s per answer · by voice or typed`;
}
