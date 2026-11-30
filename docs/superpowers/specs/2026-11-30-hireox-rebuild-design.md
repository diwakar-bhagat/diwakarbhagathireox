# HireOX rebuild — design

Date: 2026-11-30 · Branch: `rebuild/nextjs` · Status: draft, awaiting your approval

## 1. Why

hireox.in reads as generic AI output, and the stack works against it:

- **The homepage is a feature grid with nothing behind it.** Ten equal cards with two-word headings ("AI Intelligence", "Credits System", "Confidence Detection: Basic tone and voice analysis insights") and no product shown.
- **Nothing tells a story.** The visitor never sees what an interview feels like, or what the report looks like.
- **Google and link previews see an empty page.** The site is a client-only Vite SPA, so crawlers get the 13-character string "HireOX.AI".
- **A refresh kills the interview.** The room says "Your active interview data was lost upon refresh."
- **The backend is one 2,517-line controller.** `server/controllers/interview.controller.js` does parsing, JD matching, planning, questioning, scoring and report building. It's hard to change one stage without breaking another.

Success means a candidate understands in one scroll what hireox does, sees a real interview and a real report, and starts one. An interview survives a refresh. Every score in the report points at the answer it came from.

## 2. What we take from the references (principles only)

We take structure and principles, not material. No code, copy, images, testimonials, logos, fonts files or persona from hiregram.ai is reused.

| From | Principle | How it shows up in hireox |
|---|---|---|
| hiregram.ai | One interviewer carries the whole story: resume → questions → score | A single named interviewer runs through every homepage chapter and the product |
| hiregram.ai | The homepage is a sequence of chapters, each showing the product, not describing it | Hero → interviewer → rounds → report → proof → start |
| hiregram.ai | Rounds are concrete: name, one-line description, real duration, what the interviewer does, a sample question | Round cards built from the real round config, not marketing copy |
| hiregram.ai | Show the actual report | The report chapter renders a real (sample) report with the production component |
| litmushiring.com | Proof is product UI, not adjectives | Every claim on the page sits next to the UI that backs it |
| litmushiring.com | Every judgment is tied to evidence ("tagged to the file and line") | Every score cites the transcript turn and a quote |
| litmushiring.com | Deterministic checks first, LLM judges second | Aggregation, thresholds and report math are code; the LLM only judges single answers |
| litmushiring.com | The FAQ answers the hard objections | FAQ covers: is the feedback real, what happens to my resume, how credits work, refunds |
| litmushiring.com | Plain sentences as headlines | Copy rules in `CLAUDE.md` |

## 3. Goals, non-goals, anti-goals

**Goals**
1. Replace the Vite client with a Next.js App Router client (TypeScript) that renders the marketing pages on the server.
2. Rebuild the homepage as a chaptered story (section 6).
3. Rebuild the app screens (setup, interview room, history, report, pricing, auth) in the new design system, against the existing Express API.
4. Make interviews resumable: all session state lives on the server, and the room rebuilds from it after a refresh.
5. Split the interview backend into pipeline stages with typed inputs and outputs (section 5), with no behaviour change beyond the fixes listed here.
6. Every score in the report carries evidence: question index, a quote, and a reason.
7. Anti-slop rules in `CLAUDE.md`, enforced by a check script that runs in CI.

**Non-goals (V1)**
- New round types that need new runtime (live code editor, puzzles, guesstimates). See open questions.
- Replacing Express, MongoDB, Firebase Auth, OpenRouter or Razorpay.
- A resume builder/editor. hiregram has one; hireox doesn't today.
- Server-side speech (Whisper or cloud TTS). V1 keeps the browser Web Speech API.

**Anti-goals: a failure even if it works**
- Any hiregram text, image, testimonial, logo or persona name appearing on hireox.
- Fake proof: invented testimonials, made-up counts ("10,000+ interviews"), or company logos without permission.
- A homepage that is still a grid of equal feature cards.
- A score in the report that can't be traced to an answer.
- Losing an in-progress interview on refresh.

## 4. Approaches considered

1. **Rebuild the client in Next.js; keep Express.** *Chosen by you.* Marketing pages render on the server; app screens are client components calling the same API. A full client rewrite, but the client is the part being replaced anyway.
2. Keep Vite and rebuild pages in place. Least churn, but crawlers still see an empty page without adding a prerender step, and the Redux/boot-sequence weight stays.
3. Next.js marketing site plus the current app on `app.hireox.in`. Fastest landing page, but two frontends, two designs and two deploys.

## 5. The interview pipeline (first principles)

The job: given a candidate's resume, a target role, and optionally a job description, run an interview that tests what they *claim*, and return a report that tells them exactly what to fix, with proof.

Working back from that, the pipeline has six stages. Each is a module with a typed input and output, a stored artifact on the interview document, and a fallback when the LLM fails.

```
 resume.pdf ─┐
 role, exp ──┼─► 1 INTAKE ─► 2 GAP ─► 3 PLAN ─► 4 CONDUCT (loop) ─► 5 SCORE ─► 6 REPORT
 JD (opt) ───┘   profile     probes    plan      turns[]             scores    report
```

| # | Stage | Input → output | Today | Change |
|---|---|---|---|---|
| 1 | **Intake** | PDF + role + experience (+ JD) → `CandidateProfile` (projects, skills, claims with metrics) and `JobRequirements` | `analyzeResume`, `analyzeJd`, `buildJdArtifacts` in the controller | Move to `server/pipeline/intake.js` |
| 2 | **Gap** | profile + requirements → probe list: *claimed but unproven*, *required but not claimed*, *claimed and required* | `services/gap.engine.js` (exists) | Keep; make its output the only source of probe topics |
| 3 | **Plan** | probes + mode + duration → `InterviewPlan`: ordered topics, start difficulty, question budget, time per question | `services/interviewPlanner.service.js` (exists) | Keep; the plan is stored and never regenerated mid-session |
| 4 | **Conduct** | plan + turn history → next action: *ask*, *follow up*, *probe deeper*, *hint*, *move on*, *finish* | `generateQuestion`, `submitAnswer` + `services/decision.engine.js` | Move the loop to `server/pipeline/conduct.js`. Persist each turn before responding, so the room can always resume |
| 5 | **Score** | each answer → rubric scores (accuracy, depth, communication, confidence), each with `{questionIndex, quote, reason}` | `normalizeEvaluation`, `buildSkillEvidenceMap` | The LLM scores one answer at a time. Aggregation is plain code |
| 6 | **Report** | scored turns → verdict, per-skill evidence, the one answer to rework first, a short practice plan | `buildReportPayload`, `buildImprovementBlueprint`, `buildSkillHeatmap` | Move to `server/pipeline/report.js`; deterministic from stage-5 data, no new LLM call |

Rules for every stage:
- Validate LLM output against a schema; on failure, retry once, then use the stage's fallback, and record that the fallback ran.
- The stage never reads `req`/`res`. Controllers become thin: parse → call stage → respond.
- Each stage gets fixture-based tests: a saved resume/answers input and its expected output shape.

**Session state (fixes refresh loss).** The interview document is the source of truth: plan, turns, current question index, time left. `GET /api/interview/session/:id` returns everything the room needs. The client keeps no interview state that the server doesn't also have.

## 6. Frontend

**Stack.** Next.js (App Router, TypeScript), Tailwind v4, `lucide-react` icons, `recharts` for report charts, TanStack Query for server data, Firebase JS SDK for Google sign-in, Razorpay checkout. Redux, axios interceptors, `react-icons` and the boot preloader are dropped.

**API wiring.** Next.js rewrites `/api/*` to the Express server, so the browser only ever talks to `hireox.in`. That removes CORS and cross-site cookie problems. The server keeps its existing auth (JWT cookie, or a Firebase ID token as a bearer header).

**Routes**

| Route | Rendering | Purpose |
|---|---|---|
| `/` | Static (server) | Homepage chapters |
| `/rounds/[slug]` | Static (server) | One page per round, for search and sharing |
| `/pricing` | Static (server) | Credit packs, FAQ |
| `/sign-in` | Client | Google sign-in |
| `/interview/new` | Client | Setup: resume, role, experience, mode, optional JD |
| `/interview/[id]` | Client | The interview room; resumes from server state |
| `/history` | Client | Past interviews |
| `/report/[id]` | Client | The report |
| `/privacy`, `/terms` | Static | Legal |

**Homepage chapters**
1. **Hero:** one sentence on what hireox does, two actions (start an interview, see a sample report).
2. **Meet the interviewer:** three beats: reads your resume → asks what a real panel would → scores every answer.
3. **Rounds:** one card per round hireox actually runs, built from the round config: name, one line, duration, what the interviewer does, a sample question, "Start this round".
4. **The report:** a walk through a real sample report, rendered with the production report component and fixture data.
5. **Proof:** only real data. Live counts from the database (interviews completed, average rating) once they're meaningful. Testimonials only from real hireox users who agreed to be quoted. Until those exist, this chapter is hidden, not filled with placeholders.
6. **FAQ:** the hard objections.
7. **Start:** one closing sentence and the primary action.

**The interviewer is TARS.** One name across the homepage, the interview room, history and reports. TARS is also the robot in the film *Interstellar*: use the name only, never the film's look, lines or imagery.

**Footer.** Same structure as hiregram's footer, with HireOX's own content:
- Brand block: the HireOX wordmark and one line on what it does.
- Columns: **Rounds** (one link per round page) · **Product** (Mock interviews, Pricing) · **Company** (About, Contact) · **Legal** (Privacy, Terms, Sitemap).
- Bottom line: © year HireOX · legal entity name · support email.
- The team credits and the "Cooked by" line in today's footer move to the About page. The newsletter form stays only if you keep it (open question).

**Design system.** Tokens live in one CSS file (`app/tokens.css`) and Tailwind reads them. Colour: near-black ink, warm paper, one accent, plus semantic success, warning and danger. Type: one display serif, one text sans, one mono. Spacing on a 4px scale. No gradient blobs, glass cards or glow. The specific values are the builder's call, within the rules in `CLAUDE.md`.

**Assets.** The existing `female-ai.mp4`/`male-ai.mp4` and PNG feature icons are dropped unless they fit the new design. New illustrations are made for hireox or omitted.

## 7. Pricing: passes instead of credits

The same model as hiregram's pricing; HireOX's own copy and prices.

- **What's sold:** one-time, time-limited passes with unlimited interviews. No subscriptions, no auto-renewal.
- **Tiers:** Day (24 h), Week (7 days), Month (30 days). Same features, different length. Prices are yours to set; the doc uses ₹99 / ₹499 / ₹999 as the working assumption.
- **Free:** 2 free interviews on sign-up. They never expire, and they aren't used while a pass is active.
- **Buying while a pass is active:** the new pass starts now and the old one ends, with a warning before payment. No stacking.
- **What counts:** an interview counts only if it runs past a minimum length. A report needs a minimum length too. HireOX's thresholds get set from its 5-question format, not copied.
- **Refunds:** your policy (open question). An accidental duplicate charge is always refunded.
- **Existing credit balances (my call):** converted to free interviews at 50 credits each, rounded down. Nobody loses what they paid for.
- **Cost risk:** every interview costs HireOX OpenRouter calls, so "unlimited" needs a fair-use cap per 24 hours, stated on the pricing page. The number is yours to set.
- **Server changes:** `user.model` gains `passType`, `passExpiresAt` and `freeInterviewsLeft`; `payment.controller` plans become passes; the interview-start check moves from "has 50 credits" to "has an active pass or a free interview". The pricing page reads plans from the API, never from a copy in the client.
- **Page structure:** intro → three pass cards → "Every pass includes" → "How passes work" FAQ → support email.

## 8. Delivery order

Each phase ships on its own and leaves production working. Phases 1 and 2 run in parallel, so the new homepage is visible early.

1. **Foundation:** `web/` Next.js app beside `client/`, tokens and core components, layout and footer, `/api` rewrite, Firebase sign-in, anti-slop check in CI.
2. **Homepage, rounds pages, pricing page and legal pages**, built on the foundation's tokens as they land. The homepage can go live at hireox.in while the app screens still link to the old client.
3. **Pipeline split:** move controller logic into `server/pipeline/*` behind the same routes; fixture tests prove the outputs keep the same shape.
4. **Resumable sessions, evidence-tagged scoring and passes** on the server.
5. **App screens:** setup → room → report → history, against the real API.
6. **Cutover:** move the app routes to the Next.js service, keep `client/` one release for rollback, then delete it.

## 9. Constraints

- Hosting: Render today (static client, API at `ox-server-90t3.onrender.com`). Next.js runs as a Render Node web service. Firebase authorised domains and Google OAuth origins stay `hireox.in`/`www.hireox.in` (see `DOMAIN_MIGRATION_HIREOX_IN.md`).
- Node `>=20.19 <23` (repo `engines`).
- Existing users, interviews and credits in MongoDB must keep working. No destructive schema changes; new fields are additive.
- Browser speech: Chrome/Edge have full support; elsewhere the room falls back to typed answers (already partly built).

## 10. Left to the builder

- Exact token values, font choice and motion timings, within `CLAUDE.md`.
- Component breakdown and file layout inside `web/`.
- Test runner choice for `server/pipeline` (Node's built-in `node:test` is the default).

## 11. Calls made during review (correct any of these)

- **Interview length stays fixed in V1.** 5 questions, time limits 60/60/90/90/120 s, as today. The Conduct "actions" (follow up, probe deeper, move on) decide *how the next question is written*, not how many there are. The timer and the report shape stay as they are (credits give way to passes, section 7), and the old Vite client keeps working against the API until cutover.
- **Rubric fields are kept, not renamed.** The existing `score`, `correctness`, `communication`, `confidence` and the 7-part `evaluationRubric` stay. A new additive `evidence: [{ questionIndex, quote, reason }]` is stored per scored dimension.
- **Old interviews get no backfill.** Reports for interviews completed before evidence tagging show their scores with a small label: "Recorded before answer links were added." No LLM backfill.
- **An interview counts when it starts (2026-11-30, open for your review).** §7's "counts only past a minimum length" is not built: HireOX's AI costs are incurred when questions are generated at start, and refunding short sessions would let start-and-delete bypass the daily cap. A session that fails because of a server error is already refunded.
- **Timer on refresh.** The question in progress restarts its timer when the room reloads; answered questions stay answered. The existing 30-minute stale rule still abandons a session, and `?resume=1` still reactivates one.

## 12. Decisions and open items

**Decided by you**
- Payment follows hiregram's model exactly (2026-11-30): 2 free interviews, then Day / Week / Month passes; passes aren't refunded.
- Browsing is open; sign-in is asked for only when the user adds something of their own (resume, job description, payment), in place, without losing what they selected.
- HireOX V1 is for candidates practising interviews. Employer-side hiring (jobs, sourcing, ATS) is out of scope.
- The interviewer is TARS.
- Pricing follows hiregram's pass model.
- The footer follows hiregram's structure.
- The homepage is built in parallel with the foundation.

**Defaults, used unless you change them**
- Rounds in V1: HR and Technical, the two hireox runs today. New round types (live coding, puzzles, guesstimates) come later.
- Pass prices: ₹99 / ₹499 / ₹999. Fair-use cap: 10 interviews per 24 hours.
- OXbot (floating chat widget) is dropped from V1; its server route stays until cutover, then goes. The newsletter signup stays as a small footer form.

**Needed from you before launch, not before building**
- Footer: legal entity name and support email.
- Privacy policy, terms, refund policy and resume-retention period. Pages are built with clearly marked gaps until the text arrives; they don't ship with gaps.
