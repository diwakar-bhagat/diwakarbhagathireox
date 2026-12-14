# CLAUDE.md — hireox

Proof before the interview. Students enter their public GitHub, Codeforces, LeetCode and Stack Overflow names and get a report where every line has a link and is sorted by who checked it: another person, a judge, or only the author. Gaps lead to real work: assignments with checks, or open issues in other people's projects. Practice interviews with TARS, the AI interviewer, live at `/practice`.

- The proof report, open work and assignments are in `web/lib/proof/`. The site, the command-line tool and the MCP server (`web/cli/`) all use that code; never write a second copy.
- Never rank a person with one overall score. Show the evidence and who checked it.

- `web/` Next.js App Router client (TypeScript), replacing `client/` (Vite, legacy, being retired).
- `server/` Express + MongoDB API. Interview logic lives in `server/pipeline/` stages.
- Visual design: `DESIGN.md`. Read it before changing any screen.
- Search: `SEO.md`. Read it before changing a page, title, link or anything search engines read.
- Product design: `docs/superpowers/specs/2026-11-30-hireox-rebuild-design.md`.

---

## Principle 0: no slop

Slop is output that looks finished and says nothing: generic UI, filler copy, decorative code, claims without proof. Every rule below is checkable. If you can't point at the check, the rule isn't met.

### Definition of done

A feature is done only when its UI, API integration, all data states (loading, empty, error, success, no permission), error handling, accessibility and tests have each been checked, and a final design, function and regression pass has been run over the screens it touches.

### Before you change anything

- Read the code you're replacing and everything that calls it. Never replace working functionality without knowing what depends on it.
- Never assume a backend contract. Read the route, controller and model, or call the endpoint, before writing the client side of it.
- Never copy a reference product blindly. Take a principle only when it fits what hireox actually does.

### Proof of work (applies to everything)

- Never say "done", "fixed" or "works" without showing the command and its output: build, lint, tests, or a screenshot of the running page.
- If a check was skipped or failed, say so in the first line of your report.
- Before finishing UI work, open the page in the browser at 375px and 1280px wide and look at it.
- Run `npm run check:slop` in `web/` before every commit. It must exit 0.

### UI

**Banned**
- Generic AI-dashboard layouts: a sidebar, four stat tiles and a chart, with no thought about what this user needs first.
- Gradient blobs, glow, `backdrop-blur` cards, animated gradient text. Gradients live only in `web/app/effects.css`, where each block states its reason; `check:slop` rejects them anywhere else.
- Buttons, links or menu items without a working action. If it isn't built, it isn't on screen.
- Fake data anywhere a user can see it: invented metrics, made-up candidates or interviews, mock production records.
- Grids of 3+ equal feature cards with an icon, a two-word title and one vague line.
- Emoji as icons or bullets. Icons come from `lucide-react` only, and only where they label something.
- Colours, font sizes, radii or shadows written inline or as raw hex/px in components. Use the tokens in `web/app/tokens.css`.
- More than one accent colour. More than one display font and one text font (plus mono).
- Grey text below 4.5:1 contrast. Check it, don't eyeball it.
- `Loading...` spinners for content with a known shape. Use a skeleton of that shape.
- Animations that don't explain anything. Motion shows cause and effect, or it isn't there. Respect `prefers-reduced-motion`.
- Stock illustrations, AI-generated people, and mockups of devices with nothing real on the screen.

**Required**
- Show the product, not adjectives about it. A claim on the homepage sits next to the real UI that backs it, rendered with the production component and fixture data.
- Every screen has designed loading, empty, error and offline states.
- Layouts work from 360px up. No horizontal scroll.
- One primary action per screen.

### Copy

**Banned words and patterns:** "AI-powered", "revolutionary", "seamless", "unlock", "supercharge", "leverage", "next-level", "game-changer", "cutting-edge", "elevate", "empower", "effortless", "in today's fast-paced world", "Cooked by", rhetorical questions as headlines, exclamation marks in UI, Title Case Headlines.

**Rules**
- The name is `hireox` everywhere: logo, page titles, search data (`SITE_NAME` in `web/lib/site.ts`), sentences and commands. One spelling, matching the address hireox.in. Always lowercase, even at the start of a sentence. `check:slop` rejects any other spelling.
- Headlines are plain sentences that say what happens. "Every question comes from your resume", not "Intelligent Question Generation".
- Numbers are real and sourced. A count on the site comes from the database or is not shown. No "10,000+", no "trusted by" without permission.
- Testimonials only from real hireox users who agreed in writing to be quoted. None from other products, ever.
- hiregram.ai is our sister company (confirmed by the project owner, 2026-12-14). Its design, components, motion and fonts may be used here directly; `DESIGN.md` records what we took. Its customers' testimonials, its user counts and ratings, its partner logos, and the names hiregram and Sara describe hiregram, not hireox, and never appear on this site.
- Never copy text, images, testimonials, logos or persona names from any other site, including litmushiring.com.
- Error messages say what happened and what to do next. "Your resume couldn't be read. Upload a text PDF under 5 MB." Not "Something went wrong."
- Durations, prices and limits are exact: "20 min", "50 credits per interview".

### Code

**Banned**
- Comments that restate the code. A comment explains *why*, or it's deleted.
- Defensive code for cases that can't happen. Silent `catch {}` blocks. A caught error is logged with context or rethrown.
- Hardcoded API responses, business rules or dropdown options in the client. Roles, rounds, plans and prices come from the API or one shared config, never a copy in a component.
- Duplicate components, and abstractions with one caller.
- Dead code, commented-out code, `console.log` left in, unused exports, unused dependencies.
- New dependencies without saying why the existing ones can't do it.
- `any` in TypeScript, unless a comment says why.
- God files. A file over 400 lines needs a reason in the PR description. `interview.controller.js` is the cautionary example.
- Business logic in React components or Express controllers. Controllers parse → call a pipeline stage → respond.
- Debug panels or test buttons shipped to production.

**Required**
- LLM output is validated against a schema before use. On failure: one retry, then the stage's fallback, and the fallback is recorded on the document.
- Scores and report math are deterministic code. The LLM judges single answers; it never aggregates.
- Every score stores its evidence: `{ questionIndex, quote, reason }`.
- Interview state lives on the server. The client can always rebuild the room from `GET /api/interview/session/:id`.
- Pipeline stages have fixture tests. A behaviour change comes with a test that fails before it and passes after.

### Writing (docs, PRs, commit messages, reports to the user)

- Lead with what changed and whether it's verified. No preamble, no recap of the request.
- Short sentences. No hedging stacks ("it seems like it might possibly").
- Lists only for things that are actually separate. Tables for comparisons.

---

## Before every commit

```bash
cd web && npm run check:slop && npm run lint && npm run test && npm run build
cd server && npm test   # once server/pipeline exists (plan 2)
```

All must pass. Paste the tail of each output in your report.

## When a rule is wrong

If a rule here blocks good work, say which rule and why in your report and propose an edit to this file. Don't quietly break it.
