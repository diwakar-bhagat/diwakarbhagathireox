# HireOX Passes + Open Access Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (chosen by the user) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace credits with hiregram-style passes (2 free interviews, then Day/Week/Month passes), and let people use HireOX without signing in until they add their resume, a job description or a payment.

**Architecture:** One pure module, `server/services/entitlement.service.js`, decides everything about passes (what a user may start, what an interview consumes, what a purchase grants). Controllers only load data, call it and save. The legacy client reads plans and the user's entitlement from the API and asks for sign-in in place (the existing `AuthModel`) at the moment it's needed, then carries on with what the user was doing.

**Tech Stack:** Express 5 + Mongoose (server), `node:test` (new, no dependency), React + Vite legacy client, Next.js `web/`.

**Spec:** `docs/superpowers/specs/2026-11-30-hireox-rebuild-design.md` §7 (pricing) and §12 (decisions). Project rules: `CLAUDE.md`.

**Plan 3 of 4.** Not in this plan: a pricing page in `web/` (needs sign-in in `web/`, plan 4), promo/college codes, refunds automation.

## Global Constraints

- Passes, exact: `day` ₹99 for 24 hours, `week` ₹499 for 7 days, `month` ₹999 for 30 days. Same features; unlimited interviews within a fair-use cap of **10 interviews started per rolling 24 hours** while a pass is active.
- Free: **2 interviews** for a new account. They never expire, and they aren't used while a pass is active.
- Buying while a pass is active: the new pass starts at purchase and the old one ends; the client warns before payment. No stacking, no auto-renewal.
- Existing users: free interviews = `floor(credits / 50)` the first time their entitlement is read (so 100 credits → 2). Nobody loses paid credits.
- An interview consumes its entitlement when it starts, exactly where credits are charged today (`generateQuestion`, and `deleteInterviewSession` for an uncharged session).
- Plans are served by `GET /api/payment/plans`. No client hardcodes a price, duration or cap.
- Pricing copy states: one-time payment, no auto-renewal, a new pass replaces the current one, passes aren't refunded. It does not promise anything the code doesn't do (no "automatic refund").
- No new npm dependencies. Currency ₹ via `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })`.
- `CLAUDE.md` rules apply to all new copy and code; `web/` checks (`check:slop`, lint, test, build) stay green.

## Review Focus

1. **A pass that expired one second ago** must not allow an interview, and must fall back to free interviews if any are left. Pinned in Task 1.
2. **Two payment confirmations for the same order** (verify call + webhook) must grant the pass once. The existing `creditsGranted` claim keeps doing this; pinned by reading in Task 2 and kept as the only grant path.
3. **A user who had credits but never paid** (100 credits) must see "2 free interviews left", not 0. Pinned in Task 1.
4. **Signing in at resume upload** must keep the selected PDF and continue the upload, with no second click. Pinned in Task 5 by manual check.
5. **Pricing while signed out** shows plans and prices (public endpoint); "Get the pass" asks for sign-in in place, then opens checkout. Pinned in Task 6 by manual check.

---

### Task 1: Entitlement service

**Files:**
- Create: `server/services/entitlement.service.js`, `server/services/entitlement.service.test.js`
- Modify: `server/package.json` (`"test": "node --test"`)
- Create: `.github/workflows/server.yml` (on PRs touching `server/**`: Node 22, `npm ci`, `npm test` in `server/`)

**Interfaces (produces):**
- `PASSES: { day: { amount: 99, durationMs, label: "Day pass" }, week: {...499, "Week pass"}, month: {...999, "Month pass"} }`
- `FREE_INTERVIEWS_ON_SIGNUP = 2`, `DAILY_INTERVIEW_CAP = 10`, `LEGACY_CREDITS_PER_INTERVIEW = 50`
- `freeInterviewsLeft(user): number` → `user.freeInterviewsLeft` if it's a number, else `Math.floor((user.credits ?? 0) / 50)`
- `hasActivePass(user, now: Date): boolean` → `passExpiresAt > now`
- `describeEntitlement(user, now, startedLast24h: number) → { passType: string|null, passExpiresAt: Date|null, freeInterviewsLeft: number, dailyRemaining: number|null, canStart: boolean, reason: null|"NO_ENTITLEMENT"|"DAILY_CAP" }` (`dailyRemaining` is null without an active pass)
- `consumeInterview(user, now, startedLast24h) → { source: "pass"|"free", update: object }` — throws `EntitlementError` with `code` `NO_ENTITLEMENT` or `DAILY_CAP`; `update` is the `$set` to persist (free: `{ freeInterviewsLeft: n - 1 }`; pass: `{}`, but first-read migration also sets `freeInterviewsLeft`)
- `grantPass(passType, now) → { passType, passExpiresAt }` — throws on unknown type
- `listPlans() → [{ id, label, amount, durationMs }]` in day, week, month order

- [ ] **Step 1: Write failing tests** (`node:test`): active pass allows start with `source: "pass"`; pass expired by 1 ms with 1 free left → `source: "free"`, update `{ freeInterviewsLeft: 0 }`; no pass and 0 free → throws `NO_ENTITLEMENT`; active pass and `startedLast24h: 10` → throws `DAILY_CAP`, `startedLast24h: 9` → ok; user `{ credits: 100 }` → `freeInterviewsLeft` 2, `{ credits: 350 }` → 7, `{ freeInterviewsLeft: 0, credits: 100 }` → 0; `grantPass("week", t)` → expires exactly `t + 7 days`; `grantPass("year")` throws; `listPlans()` ids `["day","week","month"]` and amounts `[99,499,999]`; `describeEntitlement` for a free user has `dailyRemaining: null`.
- [ ] **Step 2: Run** `cd server && npm test` → FAIL (module missing).
- [ ] **Step 3: Implement** the module. Pure functions only; no Mongoose import.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(server): entitlement service for passes`

### Task 2: Passes in payments and the user model

**Files:**
- Modify: `server/models/user.model.js` (add `passType: { type: String, enum: ["day","week","month"], default: null }`, `passExpiresAt: { type: Date, default: null }`, `freeInterviewsLeft: { type: Number }` with **no default**, so legacy users migrate from credits), `server/models/payment.model.js` (add `passType: String`), `server/controllers/payment.controller.js`, `server/routes/payment.route.js`, `server/controllers/user.controller.js`

**Interfaces:**
- Consumes: `grantPass`, `listPlans`, `describeEntitlement`, `PASSES` (Task 1).
- Produces: `GET /api/payment/plans` (public) → `{ plans: listPlans(), freeInterviewsOnSignup: 2, dailyInterviewCap: 10 }`.
- `POST /api/payment/order` body `{ planId: "day"|"week"|"month" }`; amount from `PASSES`; payment saved with `passType`.
- The existing idempotent claim (`creditsGranted: { $ne: true }`) stays the only grant path; on claim it `$set`s `grantPass(passType, now)` on the user instead of `$inc` credits. Payments created before this change (no `passType`) keep granting credits as before.
- `GET /api/user/current-user` adds `entitlement: describeEntitlement(user, now, startedLast24h)` (count of the user's interviews with `createdAt` in the last 24 h).

- [ ] **Step 1: Write a failing test** in `entitlement.service.test.js` for the grant payload helper `passGrantUpdate(payment, now)` → `{ $set: { passType, passExpiresAt } }` for a pass payment and `{ $inc: { credits } }` for a legacy credit payment. (Add `passGrantUpdate` to the service.)
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** the helper, then wire the models, controller, route and current-user. **Step 4: Run** `npm test` → PASS, and `node --check` on each changed file.
- [ ] **Step 5: Commit** `feat(server): sell passes instead of credits`

### Task 3: Interviews consume entitlement

**Files:**
- Modify: `server/controllers/interview.controller.js` (`generateQuestion` credit check at the `user.credits < CREDIT_COST_PER_INTERVIEW` block and the charge block after `interview.questions = ...`; `deleteInterviewSession` charge block)

**Interfaces:**
- Consumes: `consumeInterview`, `EntitlementError` (Task 1).
- The pre-check returns `402 { error: "NO_ENTITLEMENT" | "DAILY_CAP", message }`. Messages: `You've used your free interviews. Get a pass to keep practising.` and `You've started 10 interviews in the last 24 hours. You can start another once the oldest is 24 hours old.` (the 10 comes from `DAILY_INTERVIEW_CAP`).
- The charge applies `update` with `User.updateOne`, sets `interview.creditsCharged = 1` and `interview.chargedAt` (the field now means "entitlement consumed"), and on persist failure restores the previous `freeInterviewsLeft` exactly as the credit refund does today.
- Response keeps `creditsLeft` (legacy client reads it) and adds `entitlement`.
- `deleteInterviewSession` uses the same consume call where it charged credits.

- [ ] **Step 1: Write a failing test** for `entitlementErrorResponse(error) → { status: 402, body: { error, message } }` (add to the service). **Step 2: Run** → FAIL. **Step 3: Implement** it and replace both credit paths. Remove `CREDIT_COST_PER_INTERVIEW` once unused. **Step 4: Run** `npm test` → PASS; `node --check controllers/interview.controller.js`; `grep -n "credits" controllers/interview.controller.js` shows only `creditsLeft`/`creditsCharged`.
- [ ] **Step 5: Commit** `feat(server): interviews use passes or free interviews`

### Task 4: Shared client helpers

**Files:**
- Create: `client/src/hooks/useSignInThen.jsx`, `client/src/utils/goHome.js`, `client/src/utils/formatInr.js`
- Modify: every `navigate("/")` and `<Navigate to='/'>` in `client/src` (Auth redirect default, Navbar logo/logout, Pricing, InterviewHistory, catch-all route)

**Interfaces:**
- `useSignInThen() → { requireSignIn(action: () => void), authModal: ReactNode }`: if signed in, runs `action` now; otherwise opens `AuthModel` and runs `action` once `userData` is set; closing the modal drops the action.
- `goHome()`: `window.location.assign("/")`, a full load so hireox.in serves the new homepage. The catch-all route renders a component that calls `window.location.replace("/")`.
- `formatInr(amount: number): string`.

- [ ] **Step 1:** Implement; replace the navigations; `Auth.jsx`'s default `redirectPath` becomes a full load to `/` when no `from` is given.
- [ ] **Step 2: Verify** `cd client && npm ci && npm run lint && npm run build` → success. `grep -rn "navigate(\"/\")\|navigate('/')" src` → no matches.
- [ ] **Step 3: Commit** `feat(client): sign in in place, home is the new site`

### Task 5: Open setup, sign in at resume

**Files:**
- Modify: `client/src/components/Step1SetUp.jsx`, `client/src/pages/InterviewHistory.jsx`

- [ ] **Step 1:** `handleUploadResume` and the JD upload use `requireSignIn(upload)`, so the chosen file is kept and the upload continues after sign-in. The active-session check skips when signed out (already does). On `402` from `generate-questions`, show the server's message with a link `See passes` → `/pricing`. Replace credit updates with `entitlement` from the response.
- [ ] **Step 2: Verify** lint + build pass. Manual check against `npm run dev` with no Firebase key: choosing a PDF and pressing upload opens the sign-in modal and the file name is still shown after closing it.
- [ ] **Step 3: Commit** `feat(client): sign in only when adding a resume`

### Task 6: Passes pricing page and pass status

**Files:**
- Modify: `client/src/pages/Pricing.jsx`, `client/src/components/Navbar.jsx`, `client/src/components/OXbot.jsx` (tier from `entitlement`), `client/src/components/loaders/PaymentProcessingOverlay.jsx` (copy)

Page structure: heading `Practise as much as you need.`; line `Your first ${freeInterviewsOnSignup} interviews are free.`; three pass cards from `GET /api/payment/plans` (label, `formatInr(amount)`, `24 hours` / `7 days` / `30 days`, `Unlimited interviews, up to ${dailyInterviewCap} a day`, button `Get the ${label}`); `Every pass includes` (voice interviews in both rounds, a full report after each interview, interview history); `How passes work` as `<details>`:
- `When does my pass start?` → `As soon as you pay. It ends 24 hours, 7 days or 30 days later.`
- `What if I buy a pass while one is active?` → `The new pass starts now and your current one ends. We'll warn you before you pay.`
- `Does it renew?` → `No. It's a one-time payment.`
- `What about my free interviews?` → `They never expire, and they aren't used while a pass is active.`
- `Can I get a refund?` → `Passes aren't refunded.`

- [ ] **Step 1:** Implement. Buying while signed out goes through `requireSignIn`; buying with an active pass shows a confirm step naming when the current pass ends. Navbar replaces the credit badge with `Day pass · ends 6 Dec, 14:00` or `2 free interviews left`, and its menu item `See passes` → `/pricing`.
- [ ] **Step 2: Verify** lint + build; `grep -rni "credit" client/src` returns only `creditsLeft` reads kept for compatibility, or nothing.
- [ ] **Step 3: Commit** `feat(client): passes pricing page`

### Task 7: New site copy and drift guard

**Files:**
- Modify: `.github/workflows/web.yml` (add `server/services/entitlement.service.js` to both path lists), `web/lib/catalog.test.ts` (free-interviews guard reads `FREE_INTERVIEWS_ON_SIGNUP` from `server/services/entitlement.service.js`), `web/components/home/Faq.tsx`, `DOMAIN_MIGRATION_HIREOX_IN.md` (remove the "sign-in redirect" gate; add Razorpay test-mode check of a Day pass before going live)

- [ ] **Step 1: Change the guard first** → RED (no such constant until Task 1 lands, so run after Task 1; RED here means the old credits regex is gone and the new one is asserted). **Step 2:** FAQ `What does it cost?` → `Your first 2 interviews are free. After that, a Day, Week or Month pass gives you unlimited interviews. See ` + `pricing`. **Step 3: Verify** `cd web && npm run check:slop && npm run lint && npm run test && npm run build`.
- [ ] **Step 4: Commit** `feat(web): pricing copy for passes`
