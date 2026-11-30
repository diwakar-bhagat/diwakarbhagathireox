# HireOX Web Foundation + Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the new `web/` Next.js app and ship the new homepage, rounds pages and About page at hireox.in, with every other route still served by the existing Vite client.

**Architecture:** `web/` is a Next.js App Router app that renders the homepage, `/rounds/[slug]` and `/about` on the server. Any route it doesn't own falls through a Next.js `fallback` rewrite to the legacy Vite client's origin, so `/interview`, `/auth`, `/history`, `/report/:id`, `/pricing` and `/assets/*` keep working unchanged. Content facts (rounds, question counts, free interviews) live in one catalog with tests that fail if they drift from the server code.

**Tech Stack:** Next.js (latest, App Router, TypeScript), Tailwind CSS v4, `motion`, `lucide-react`, `zod`, Firebase JS SDK (newsletter only), Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-hireox-rebuild-design.md` (sections 2, 3, 6, 8 phases 1–2, 12). Project rules: `CLAUDE.md`.

**This is plan 1 of 4.** Later plans: (2) pipeline split, resumable sessions and evidence-tagged scoring; (3) passes pricing; (4) app screens, sign-in, `/api` rewrite and cutover. Not in this plan: pricing page, legal pages, Proof chapter, sign-in, the `/api` rewrite.

## Global Constraints

- Node `>=20.19.0 <23`, npm `>=10` (repo `engines`). `web/package.json` declares the same `engines`.
- No text, image, testimonial, logo, font file or persona from hiregram.ai or litmushiring.com, anywhere.
- The interviewer is named `TARS`. Name only; nothing from the film *Interstellar*.
- Colours, font families and radii come only from `web/app/tokens.css`. One accent colour. Every text/background token pair used ≥ 4.5:1 contrast.
- Display and text fonts are the implementer's choice via `next/font/google`, but not Inter, Roboto, Arial, Open Sans or the system default stack.
- Copy follows `CLAUDE.md` → Copy: no banned words, no exclamation marks, sentence-case headings, exact numbers only.
- No link or button without a working target. Footer columns and lines appear only when their target exists.
- `client/` and `server/` are not modified by this plan, except `CLAUDE.md`'s commit checklist (Task 1).
- `npm run check:slop`, `npm run lint`, `npm run test` and `npm run build` pass in `web/` before every commit.

## Review Focus

1. **A 360px-wide phone:** no horizontal scroll on `/`, `/rounds/hr`, `/rounds/technical`, `/about`. Pinned in Task 9.
2. **`prefers-reduced-motion: reduce`:** every chapter's text is visible without waiting for an animation. Pinned in Task 9.
3. **A crawler with no JavaScript:** the HTML of `/` contains the `<h1>` and both round names. This is the reason for the rewrite. Pinned in Task 9.
4. **An unknown round slug** (`/rounds/dsa`) returns the 404 page, not a crash or a legacy-client page. Pinned in Task 8 (`dynamicParams = false`) and Task 9.
5. **A deploy without `LEGACY_CLIENT_ORIGIN`** fails the build with a clear message, instead of silently 404ing every app route. Pinned in Task 1.

---

### Task 1: Scaffold `web/` with the legacy fallback

**Files:**
- Create: `web/` via `create-next-app`, then `web/lib/rewrites.ts`, `web/lib/rewrites.test.ts`, `web/next.config.ts`, `web/.env.example`, `web/vitest.config.ts`
- Modify: `CLAUDE.md` ("Before every commit" block)

**Interfaces:**
- Produces: `buildRewrites(legacyOrigin: string | undefined): { beforeFiles: Rewrite[]; afterFiles: Rewrite[]; fallback: Rewrite[] }` where `Rewrite = { source: string; destination: string }`.
- Produces: npm scripts in `web/package.json`: `dev`, `build`, `start`, `lint`, `test` (`vitest run`), `test:e2e` (`playwright test`), `check:slop` (Task 2).

- [ ] **Step 1: Scaffold.** From the repo root: `npx create-next-app@latest web --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm`. Add `"engines"` matching the root. Install dev deps: `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test`. Install deps: `motion lucide-react zod firebase`. Delete the scaffold's demo content in `app/page.tsx` and `public/*.svg`.

- [ ] **Step 2: Write the failing test** `web/lib/rewrites.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { buildRewrites } from "./rewrites";

describe("buildRewrites", () => {
  it("sends every unmatched route to the legacy client", () => {
    const r = buildRewrites("https://legacy.example.com/");
    expect(r.fallback).toEqual([
      { source: "/:path*", destination: "https://legacy.example.com/:path*" },
    ]);
    expect(r.beforeFiles).toEqual([]);
    expect(r.afterFiles).toEqual([]);
  });

  it.each([undefined, "", "   "])("throws when the origin is %j", (value) => {
    expect(() => buildRewrites(value)).toThrow("LEGACY_CLIENT_ORIGIN is not set");
  });

  it("rejects an origin that is not http(s)", () => {
    expect(() => buildRewrites("legacy.example.com")).toThrow("LEGACY_CLIENT_ORIGIN must start with http:// or https://");
  });
});
```

- [ ] **Step 3: Run it.** `cd web && npx vitest run lib/rewrites.test.ts`. Expected: FAIL, module not found.

- [ ] **Step 4: Implement `buildRewrites` in `web/lib/rewrites.ts`.** Trim, strip trailing slashes, validate as in the test. In `web/next.config.ts`: `rewrites: async () => buildRewrites(process.env.LEGACY_CLIENT_ORIGIN)`. `web/.env.example` documents `LEGACY_CLIENT_ORIGIN=http://localhost:5173`, `NEXT_PUBLIC_FIREBASE_API_KEY=`, `SUPPORT_EMAIL=`, `LEGAL_ENTITY=`, `NEXT_PUBLIC_SITE_URL=https://hireox.in`. `vitest.config.ts`: jsdom environment, `@` alias, setup file importing `@testing-library/jest-dom/vitest`.

- [ ] **Step 5: Run tests and build.** `npx vitest run` → PASS. `LEGACY_CLIENT_ORIGIN= npm run build` → fails with "LEGACY_CLIENT_ORIGIN is not set". `LEGACY_CLIENT_ORIGIN=http://localhost:5173 npm run build` → succeeds.

- [ ] **Step 6: Fix the commit checklist in `CLAUDE.md`.** Replace the "Before every commit" code block with:

```bash
cd web && npm run check:slop && npm run lint && npm run test && npm run build
cd server && npm test   # once server/pipeline exists (plan 2)
```

- [ ] **Step 7: Commit.** `git add web CLAUDE.md && git commit -m "feat(web): scaffold Next.js app with legacy client fallback"`

---

### Task 2: Anti-slop check script

**Files:**
- Create: `web/scripts/check-slop.mjs`, `web/scripts/check-slop.test.mjs`
- Modify: `web/package.json` (script `"check:slop": "node scripts/check-slop.mjs"`)

**Interfaces:**
- Produces: `scanText(filePath: string, text: string): Finding[]`, `scanDir(webRoot: string): Finding[]`, `Finding = { file: string; line: number; rule: RuleId; match: string }`.
- `RuleId` is one of `"banned-word" | "raw-hex" | "arbitrary-value" | "decorative-effect" | "emoji" | "console-log" | "any-type" | "file-too-long"`.
- CLI scans `app/`, `components/`, `lib/`, `content/` (files `.ts .tsx .css .json .md`), skips `*.test.*`, prints `file:line rule "match"` per finding, exits 1 if any.

Rules (exact):
- `banned-word`, case-insensitive, whole word or phrase: `ai-powered, revolutionary, seamless, seamlessly, unlock, supercharge, leverage, next-level, game-changer, game changer, cutting-edge, elevate, empower, effortless, effortlessly, fast-paced world, cooked by`.
- `raw-hex`: `#[0-9a-fA-F]{3,8}\b` in any file except `app/tokens.css`.
- `arbitrary-value`: Tailwind arbitrary colour or length, `-\[(#|\d+(\.\d+)?(px|rem|em)\])`.
- `decorative-effect`: `backdrop-blur`, `bg-gradient-`, `bg-linear-`, `bg-radial-`, `bg-conic-`, `linear-gradient(`, `radial-gradient(`, `conic-gradient(`.
- `emoji`: `\p{Extended_Pictographic}` (flag `u`).
- `console-log`: `console.log(`.
- `any-type`: `: any\b` or `as any\b`, unless the same line contains `// any:`.
- `file-too-long`: more than 400 lines (reported once, `line: 401`).

- [ ] **Step 1: Write the failing tests** with `node:test`, one per rule, each asserting `scanText` on a small string returns exactly one finding with that `rule` and the right `line`. Also: `scanText("app/tokens.css", "--color-ink: #111;")` → `[]`; `scanText("x.tsx", "const a: any = 1; // any: third-party type")` → `[]`; `scanText("x.tsx", "Leverage")` → one `banned-word`; `scanText("x.tsx", "leveraged")` → `[]` (whole word).
- [ ] **Step 2: Run.** `node --test scripts/check-slop.test.mjs` → FAIL.
- [ ] **Step 3: Implement** `scanText`, `scanDir` and the CLI entry (`if (import.meta.url === pathToFileURL(process.argv[1]).href)`).
- [ ] **Step 4: Run.** Tests PASS. `npm run check:slop` on the scaffold → exit 0 (fix scaffold leftovers if not).
- [ ] **Step 5: Add `node --test scripts/` to the `test` script** so `npm run test` runs both Vitest and these tests.
- [ ] **Step 6: Add CI.** Create `.github/workflows/web.yml`: on `pull_request` and `push` to `main` with `paths: ["web/**"]`; Node 22; working directory `web`; run `npm ci`, `npm run check:slop`, `npm run lint`, `npm run test`, and `npm run build` with `LEGACY_CLIENT_ORIGIN=http://127.0.0.1:5999`.
- [ ] **Step 7: Commit.** `feat(web): add anti-slop check and CI`

---

### Task 3: Design tokens, fonts and base layout

**Files:**
- Create: `web/app/tokens.css`, `web/lib/contrast.ts`, `web/lib/contrast.test.ts`
- Modify: `web/app/globals.css`, `web/app/layout.tsx`

**Interfaces:**
- Produces Tailwind theme tokens (defined in `@theme` inside `tokens.css`, so utilities like `text-ink`, `bg-paper` exist): `--color-ink`, `--color-ink-muted`, `--color-paper`, `--color-paper-raised`, `--color-rule`, `--color-accent`, `--color-on-accent`, `--color-success`, `--color-warning`, `--color-danger`, `--font-display`, `--font-text`, `--radius-card`. Light theme only in V1; no theme toggle.
- Produces: `contrastRatio(hexA: string, hexB: string): number` (WCAG 2.1 relative luminance), `readColorTokens(css: string): Record<string, string>` (name without `--color-` → hex).

- [ ] **Step 1: Write the failing test** `lib/contrast.test.ts`: `contrastRatio("#000000", "#ffffff")` ≈ 21 (to 1 decimal); `contrastRatio("#777777", "#ffffff")` ≈ 4.5 (to 1 decimal). Then read `app/tokens.css` from disk and assert each pair ≥ 4.5: `ink/paper`, `ink/paper-raised`, `ink-muted/paper`, `ink-muted/paper-raised`, `on-accent/accent`, `accent/paper`, `danger/paper`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `contrast.ts`; write `tokens.css` (values are your call within Global Constraints: near-black ink, warm paper, one accent); import it from `globals.css` after `@import "tailwindcss";`. In `layout.tsx`, load the two fonts with `next/font/google`, expose them as `--font-display` / `--font-text`, set `<html lang="en">`, body `bg-paper text-ink font-text`. Add `@media (prefers-reduced-motion: reduce)` handling in `globals.css` that disables transitions and animations.
- [ ] **Step 4: Run** tests and `check:slop` → PASS.
- [ ] **Step 5: Commit.** `feat(web): design tokens with contrast test`

---

### Task 4: Content catalog with drift guards

**Files:**
- Create: `web/lib/catalog.ts`, `web/lib/catalog.test.ts`, `web/lib/site.ts`, `web/lib/site.test.ts`

**Interfaces:**
- Produces in `catalog.ts`:
  - `type InterviewMode = "HR" | "Technical"`
  - `type Round = { slug: "hr" | "technical"; mode: InterviewMode; name: string; summary: string; tarsDoes: readonly [string, string, string]; sampleQuestion: string }`
  - `const ROUNDS: readonly Round[]`, `getRound(slug: string): Round | undefined`
  - `const INTERVIEW_FACTS = { questionCount: 5, answerSecondsMin: 60, answerSecondsMax: 120, freeInterviews: 2 } as const`
  - `formatRoundFacts(): string` → `"5 questions · 60–120 s per answer · by voice or typed"`
- Produces in `site.ts`:
  - `const LEGACY_ROUTES = { startInterview: "/interview", signIn: "/auth", pricing: "/pricing", history: "/history" } as const`
  - `type NavLink = { label: string; href: string }`, `type FooterColumn = { title: string; links: NavLink[] }`
  - `footerColumns(opts: { supportEmail?: string }): FooterColumn[]`
  - `footerLegalLine(opts: { year: number; legalEntity?: string; supportEmail?: string }): string[]`

Exact catalog copy:

| field | `hr` | `technical` |
|---|---|---|
| `mode` | `"HR"` | `"Technical"` |
| `name` | `HR round` | `Technical round` |
| `summary` | `Behavioural questions about how you work with people, handle pressure and make decisions.` | `Technical questions for the role you pick, starting from the projects on your resume.` |
| `tarsDoes[0]` | `Asks about situations from your resume and past roles.` | `Starts from the stack and projects on your resume.` |
| `tarsDoes[1]` | `Asks for a specific example when an answer stays general.` | `Raises the difficulty when you answer well, and asks about trade-offs when you skip them.` |
| `tarsDoes[2]` | `Scores how clearly you structure each story.` | `Scores depth, correctness and how clearly you explain it.` |
| `sampleQuestion` | `Tell me about a time a project you owned slipped. What did you tell your manager, and when?` | `Your resume says you cut API latency by 40%. Where was the time going, and how did you find it?` |

- [ ] **Step 1: Write the failing tests.**
  - `catalog.test.ts`: `ROUNDS.map(r => r.slug)` equals `["hr", "technical"]`; `getRound("dsa")` is `undefined`; `formatRoundFacts()` equals the string above.
  - Drift guard, mode: read `../server/models/interview.model.js`; the `mode` enum (`/enum:\s*\[\s*"HR"\s*,\s*"Technical"\s*\]/`) exists, and `ROUNDS.map(r => r.mode)` equals `["HR", "Technical"]`.
  - Drift guard, timing: read `../server/controllers/interview.controller.js`; it contains `[60, 60, 90, 90, 120]` (5 entries; min 60, max 120 match `INTERVIEW_FACTS`).
  - Drift guard, free interviews: from `../server/models/user.model.js` read the `credits` default (100) and from the controller `CREDIT_COST_PER_INTERVIEW = 50`; `Math.floor(100 / 50)` equals `INTERVIEW_FACTS.freeInterviews`.
  - `site.test.ts`: `footerColumns({})` titles are `["Rounds", "Product", "Company"]`; Rounds links are `/rounds/hr`, `/rounds/technical`; Product links are `Mock interviews → /interview`, `Pricing → /pricing`; Company is `[About → /about]` with no Contact; `footerColumns({ supportEmail: "help@x.in" })` Company adds `Contact → mailto:help@x.in`. `footerLegalLine({ year: 2026 })` equals `["© 2026 HireOX"]`; with both options, equals `["© 2026 HireOX", "<entity>", "<email>"]`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** both files. Rounds column links are built from `ROUNDS`, never typed twice.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit.** `feat(web): rounds catalog and site config with drift guards`

---

### Task 5: Header, footer and newsletter

**Files:**
- Create: `web/components/site/Header.tsx`, `web/components/site/Footer.tsx`, `web/components/site/NewsletterForm.tsx`, `web/lib/firebase.ts`, `web/lib/newsletter.ts`, `web/lib/newsletter.test.ts`, `web/components/site/Footer.test.tsx`
- Modify: `web/app/layout.tsx`

**Interfaces:**
- Consumes: `footerColumns`, `footerLegalLine`, `LEGACY_ROUTES` (Task 4).
- Produces: `getFirebaseApp(): FirebaseApp` (lazy singleton; config = the values in `client/src/utils/firebase.js`, API key from `NEXT_PUBLIC_FIREBASE_API_KEY`).
- Produces: `normalizeEmail(raw: string): string | null` (trim + lowercase; `null` if it fails `/^\S+@\S+\.\S+$/`) and `subscribeToNewsletter(email: string, source?: string): Promise<{ status: "subscribed" | "exists" }>`, same Firestore collection (`newsletter_subscribers`), document id and fields as `client/src/services/newsletter.js`, so `firebase/firestore.rules` keeps working unchanged.
- `Footer` props: `{ supportEmail?: string; legalEntity?: string; year: number }`. `layout.tsx` passes `process.env.SUPPORT_EMAIL`, `process.env.LEGAL_ENTITY`, and the current year.

- [ ] **Step 1: Write the failing tests.** `newsletter.test.ts`: `normalizeEmail("  A@B.co ")` → `"a@b.co"`, `normalizeEmail("nope")` → `null`. `Footer.test.tsx`: with no env props, there's no "Contact" link and no `mailto:`; the legal line text is `© 2026 HireOX`; with `supportEmail`, a `mailto:` link exists; every rendered `<a>` has a non-empty `href`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
  - **Header:** wordmark `HireOX` → `/`; links `Rounds` → `/#rounds`, `Pricing` → `/pricing`, `Sign in` → `/auth`; primary button `Start a free interview` → `/interview`. Below 640px the links collapse into a disclosure menu, a `<button aria-expanded>`.
  - **Footer:** brand block (`HireOX` + `Mock interviews with TARS, an AI interviewer that asks about your resume and scores every answer.`), the columns, the newsletter form, then the legal line.
  - **NewsletterForm** (client component): label `Get product updates by email`, button `Subscribe`. Messages: `You're subscribed.` / `This email is already subscribed.` / `Enter a valid email address.` / `Couldn't subscribe. Try again in a minute.` Log the real error with `console.error` and context.
- [ ] **Step 4: Run** tests, lint, `check:slop` → PASS. Run `npm run dev` with a `.env.local`, subscribe a test address, and confirm the document appears in Firestore `newsletter_subscribers`.
- [ ] **Step 5: Commit.** `feat(web): header, footer and newsletter`

---

### Task 6: Report summary from a real report

**Files:**
- Create: `web/lib/report.ts`, `web/lib/report.test.ts`, `web/components/report/ReportSummary.tsx`, `web/components/report/ReportSummary.test.tsx`
- Create (by a person with a HireOX account): `web/content/sample-report.json`

**Interfaces:**
- Produces in `report.ts`:
  - `ReportSummarySchema` (zod), the subset of `buildReportPayload` output (`server/controllers/interview.controller.js`) the homepage shows: `{ targetRole: string; overall: { readinessScore10: number; strengths: string[]; weaknesses: string[] }; cognitive: { structure: number; examples: number; depth: number; tradeoffs: number; clarity: number }; questions: { index: number; text: string; answered: boolean; score10: number | null; feedback: string }[] }`. Unknown keys are stripped.
  - `type ReportSummaryData = z.infer<typeof ReportSummarySchema>`
  - `parseReport(json: unknown): ReportSummaryData`, which throws a `ZodError` on bad input.
  - `loadSampleReport(dir?: string): ReportSummaryData | null`: reads `<dir ?? process.cwd()>/content/sample-report.json`, returns `null` if the file doesn't exist, and throws if it exists but is invalid, so the build fails rather than shipping a broken chapter.
  - `pickAnswerToRework(questions: ReportSummaryData["questions"]): ReportSummaryData["questions"][number] | null`: the answered question with the lowest `score10`, the earliest on ties, `null` if none are answered.
- `ReportSummary` props: `{ report: ReportSummaryData }`.

- [ ] **Step 1: Write the failing tests.**
  - `pickAnswerToRework`: lowest of `[7.5, 4, 4, null]` → the first `4`; all unanswered → `null`.
  - `parseReport`: rejects a missing `cognitive`; keeps `score10: null`; strips `interviewId`.
  - `loadSampleReport`: missing dir → `null`; invalid JSON file in a temp dir → throws.
  - `ReportSummary`: renders target role, `readinessScore10` as `7.2 / 10`, five labelled scores (`Structure`, `Examples`, `Depth`, `Trade-offs`, `Clarity`), every question, and an unanswered question shown as `Not answered`, never `0`. The rework question is under the heading `Rework this answer first`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** No calculations in the component beyond formatting. Rework selection comes from `pickAnswerToRework`.
- [ ] **Step 4: Get the sample report (needs a person).** A team member runs a real interview on hireox.in with someone who agrees to it being shown, saves the JSON of `GET https://ox-server-90t3.onrender.com/api/interview/report/<id>` while signed in, and runs `node scripts/import-report.mjs <file>`. The script writes `web/content/sample-report.json` with only the fields the homepage shows; answers and ids are dropped. Never write or edit the scores or feedback by hand. Until the file exists, the homepage omits the report chapter (Task 7).
- [ ] **Step 5: Run** → PASS.
- [ ] **Step 6: Commit.** `feat(web): report summary component and sample report loader`

---

### Task 7: Homepage chapters

**Files:**
- Create: `web/components/home/HomeView.tsx`, `HomeView.test.tsx`, `Hero.tsx`, `MeetTars.tsx`, `Rounds.tsx`, `RoundCard.tsx`, `RoundCard.test.tsx`, `ReportWalk.tsx`, `Faq.tsx`, `StartCta.tsx`
- Modify: `web/app/page.tsx`

**Interfaces:**
- Consumes: `ROUNDS`, `INTERVIEW_FACTS`, `formatRoundFacts` (Task 4); `LEGACY_ROUTES` (Task 4); `loadSampleReport`, `ReportSummary`, `ReportSummaryData` (Task 6).
- `app/page.tsx` is a server component: `return <HomeView report={loadSampleReport()} />`.
- `HomeView` props: `{ report: ReportSummaryData | null }`. It composes the chapters, passing `hasReport={report !== null}` to `Hero` and `report` to `ReportWalk`.
- `RoundCard` props: `{ round: Round }`. It's a client component: a disclosure whose header is a `<button aria-expanded aria-controls>` and whose panel holds `tarsDoes` and `sampleQuestion`.

Exact copy:
- **Hero:**
  - `<h1>`: `Practise the interview before it counts.`
  - Sub: `TARS reads your resume, asks the questions a real panel would, and scores every answer against what you said.`
  - Primary: `Start a free interview` → `/interview`. Secondary, only when `hasReport`: `See a real report` → `#report`.
  - Note: `Your first ${INTERVIEW_FACTS.freeInterviews} interviews are free.`
- **MeetTars:** heading `Meet TARS, your interviewer.` Three beats, each a numbered `<h3>` and a paragraph:
  1. `It reads your resume.` / `Upload a PDF. TARS pulls out your projects, skills and the claims behind them, and decides what to ask about.`
  2. `It interviews you, out loud.` / `${INTERVIEW_FACTS.questionCount} questions, asked and answered by voice. Each one is written after your last answer, so a vague answer gets a sharper follow-up.`
  3. `It scores what you said.` / `Every answer is scored on structure, examples, depth, trade-offs and clarity, with written feedback on what to change.`
- **Rounds** (`id="rounds"`): heading `Choose your round.` Line under it: `formatRoundFacts()`. One `RoundCard` per round. Each card shows `name`, `summary` and a `Start this round` link → `/interview`. The expanded panel shows a `What TARS does` list and `TARS might ask:` with the sample question.
- **ReportWalk** (`id="report"`, rendered only when `report` is non-null): heading `Every interview ends with a report you can act on.` Caption: `A real report from a HireOX interview, shared with permission.` Then `<ReportSummary report={report} />`.
- **Faq:** heading `Questions`. Use native `<details>`/`<summary>`.
  - `Do I need a microphone?` → `It helps. TARS asks out loud and listens in Chrome and Edge. In other browsers, or if you prefer, you can type your answers.`
  - `What does TARS ask about?` → `Your resume and the role you choose. If you add a job description, TARS also compares your resume with it and asks about the gaps.`
  - `How are answers scored?` → `Each answer gets a score out of 10, ratings for structure, examples, depth, trade-offs and clarity, and written feedback. The report lists every question with its score.`
  - `What does it cost?` → `Your first ${INTERVIEW_FACTS.freeInterviews} interviews are free. After that, see ` + link `pricing` → `/pricing` + `.`
- **StartCta:** heading `Run your first interview tonight.` Button `Start a free interview` → `/interview`.
- **Motion:** chapters fade and rise once on entering the viewport via `motion`'s `whileInView`. With reduced motion, `initial` is the final state, so nothing starts hidden.

- [ ] **Step 1: Write the failing tests.** `RoundCard.test.tsx`: the panel is hidden by default; clicking or pressing Enter on the header sets `aria-expanded="true"` and shows the sample question. `HomeView.test.tsx`: exactly one `<h1>`; both round names present; with `report={null}`, there's no `#report` section and no `See a real report` link; with a valid report, both are present.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the chapters in this order: Hero, MeetTars, Rounds, ReportWalk, Faq, StartCta. One primary action per screen-height. Use `lucide-react` icons only where they label something.
- [ ] **Step 4: Run** tests, lint, `check:slop`, build → PASS. With `npm run dev`, look at `/` at 375px and 1280px wide and fix anything broken before committing.
- [ ] **Step 5: Commit.** `feat(web): homepage chapters`

---

### Task 8: Rounds pages, About, metadata, sitemap, 404

**Files:**
- Create: `web/app/rounds/[slug]/page.tsx`, `web/app/about/page.tsx`, `web/app/not-found.tsx`, `web/app/sitemap.ts`, `web/app/robots.ts`, `web/app/opengraph-image.tsx`, `web/app/sitemap.test.ts`
- Modify: `web/app/layout.tsx` (default metadata)

**Interfaces:**
- Consumes: `ROUNDS`, `getRound`, `formatRoundFacts` (Task 4).
- `rounds/[slug]/page.tsx`: `generateStaticParams()` from `ROUNDS`; `export const dynamicParams = false`; `generateMetadata` → title `${round.name} mock interview · HireOX`, description = `summary`. The page shows `name`, `summary`, `formatRoundFacts()`, the `What TARS does` list, the sample question, and `Start this round` → `/interview`.
- `about/page.tsx`: heading `About HireOX`. Body: `HireOX is built by Gautam Sharma, Vansh Harit, Garv Kathuria, Diwakar Bhagat and Karan Shakya.` Each name links to the LinkedIn URL in `client/src/components/Footer.jsx`, with tracking query strings removed.
- Default metadata in `layout.tsx`: `metadataBase` from `NEXT_PUBLIC_SITE_URL`, title `HireOX · Mock interviews with TARS`, description `Practise interviews with TARS. It reads your resume, asks what a real panel would, and scores every answer.`
- `sitemap.ts` lists `/`, `/about`, and each `/rounds/<slug>`. `robots.ts` allows all and points to the sitemap. `opengraph-image.tsx` uses `next/og` with the wordmark and the hero `<h1>` text, in token colours (read hex from `tokens.css` via `readColorTokens`).
- `not-found.tsx`: heading `This page doesn't exist.` and a link `Go to the homepage` → `/`.

- [ ] **Step 1: Write the failing test** `sitemap.test.ts`: the URLs are exactly `/`, `/about`, `/rounds/hr`, `/rounds/technical` on `NEXT_PUBLIC_SITE_URL`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** all files.
- [ ] **Step 4: Run** tests, `check:slop`, build. The build output lists `/rounds/hr` and `/rounds/technical` as static (`●`/`○`).
- [ ] **Step 5: Commit.** `feat(web): rounds pages, about, metadata, sitemap`

---

### Task 9: End-to-end smoke tests

**Files:**
- Create: `web/playwright.config.ts`, `web/e2e/site.spec.ts`

**Interfaces:**
- `playwright.config.ts`: `webServer` runs `npm run build && npm run start` with `LEGACY_CLIENT_ORIGIN=http://127.0.0.1:5999`, on port 3100, Chromium only.

- [ ] **Step 1: Write the tests** in `e2e/site.spec.ts`:
  - `no horizontal scroll at 360px`: for each of `/`, `/rounds/hr`, `/rounds/technical`, `/about` at viewport 360×800, `document.documentElement.scrollWidth <= 360`.
  - `content visible with reduced motion`: `page.emulateMedia({ reducedMotion: "reduce" })`, load `/`. Every `h2` is visible, and its computed `opacity` is `"1"` immediately after load.
  - `server HTML has the story`: a context with `javaScriptEnabled: false`. The `/` response HTML contains `Practise the interview before it counts.`, `HR round` and `Technical round`.
  - `unknown round is a 404`: `/rounds/dsa` returns status 404 and shows `This page doesn't exist.`
  - `round card opens by keyboard`: on `/`, Tab to the first round card header, press Enter, and `TARS might ask:` becomes visible.
  - `screenshots`: save full-page screenshots of `/` at 375 and 1280 wide to `e2e/__screenshots__/` (gitignored) for review.
- [ ] **Step 2: Run** `npx playwright install chromium && npm run test:e2e`. All pass. Open both screenshots and check them against `CLAUDE.md` → UI before committing.
- [ ] **Step 3: Commit.** `test(web): end-to-end smoke tests`

---

### Task 10: Deploy to Render and switch hireox.in (needs the project owner)

**Files:**
- Modify: `DOMAIN_MIGRATION_HIREOX_IN.md` (append a "Next.js web service" section with the steps below and the env table)

- [ ] **Step 1: Find the legacy origin.** Record the Render URL of the current static client (one of `ox-client.onrender.com` / `diwakarbhagathireox.onrender.com`). Confirm `https://<it>/history` serves the app (the SPA `_redirects` rule).
- [ ] **Step 2: Create a Render web service** with root `web`, Node 22, build `npm ci && npm run build`, start `npm run start`. Env: `LEGACY_CLIENT_ORIGIN=<step 1>`, `NEXT_PUBLIC_SITE_URL=https://hireox.in`, `NEXT_PUBLIC_FIREBASE_API_KEY`, and optionally `SUPPORT_EMAIL` and `LEGAL_ENTITY`.
- [ ] **Step 3: Verify on the service's onrender URL** before touching DNS: `/` and `/rounds/hr` are new; `/interview`, `/auth`, `/history`, `/pricing` and `/report/<real id>` load the legacy app through the fallback; Google sign-in works from `/auth`.
- [ ] **Step 4: Move the `hireox.in` and `www.hireox.in` custom domains** from the static site to the web service in Render. Repeat step 3's checks on `https://hireox.in`. Check `view-source:https://hireox.in` shows the hero text.
- [ ] **Step 5: Rollback** if anything fails: move the domains back to the static site. Nothing else changed.
- [ ] **Step 6: Commit** the runbook update. `docs: add web service deploy steps`
