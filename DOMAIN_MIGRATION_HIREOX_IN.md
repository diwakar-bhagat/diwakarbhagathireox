# Domain Migration Runbook (`diwakarbhagathireox.onrender.com` -> `hireox.in`)

## Automated Changes (already applied in repo)

- Updated backend default CORS allowlist in `server/index.js` to include:
  - `https://hireox.in`
  - `https://www.hireox.in`
- Updated `server/.env.example`:
  - `CLIENT_ORIGINS=https://hireox.in,https://www.hireox.in,http://localhost:5173,http://127.0.0.1:5173`
- Updated `client/.env.example`:
  - `VITE_SERVER_URL=https://ox-server-90t3.onrender.com`

## MANUAL: Firebase Console

1. Go to Firebase Console -> Authentication -> Settings -> Authorized domains.
2. Add:
   - `hireox.in`
   - `www.hireox.in`
3. Keep old domain temporarily during migration:
   - `diwakarbhagathireox.onrender.com`

## MANUAL: Google OAuth (Cloud Console)

1. Go to Google Cloud Console -> APIs & Services -> Credentials.
2. Open the OAuth Web Client used by Firebase Auth.
3. Add Authorized JavaScript origins:
   - `https://hireox.in`
   - `https://www.hireox.in`
4. Ensure redirect URI for Firebase handler is present:
   - `https://hireox-2a852.firebaseapp.com/__/auth/handler`

## MANUAL: Razorpay Webhooks

1. Open Razorpay Dashboard -> Webhooks.
2. Ensure webhook endpoint points to backend API host (not frontend domain).
3. If backend host is still Render API service, keep endpoint on that host.
4. Rotate and set webhook secret in backend env (if webhook flow is enabled).

## MANUAL: Render Environment Variables

### Backend service

- `CLIENT_ORIGINS=https://hireox.in,https://www.hireox.in,https://diwakarbhagathireox.onrender.com,http://localhost:5173,http://127.0.0.1:5173`
- `FIREBASE_WEB_API_KEY=<firebase_web_api_key_for_hireox-2a852>`
- `JWT_SECRET=<strong_secret>`
- Keep existing payment/database secrets.

### Frontend service

- `VITE_SERVER_URL=https://ox-server-90t3.onrender.com` (or your backend custom API domain)
- `VITE_FIREBASE_APIKEY=<same_firebase_web_api_key>`
- `VITE_RAZORPAY_KEY_ID=<live_key_id>`

Redeploy backend and frontend after env updates.

## MANUAL: Canonical Domain Enforcement

In Render frontend "Redirects/Rewrites":

1. Redirect `https://www.hireox.in/*` -> `https://hireox.in/:splat` with `301`.
2. Keep old Render frontend domain live briefly, then add `301` to canonical.

## MANUAL: SSL/TLS Validation

1. Confirm certificate is valid for:
   - `hireox.in`
   - `www.hireox.in`
2. Confirm no mixed-content errors in browser console.

## Verification (post-deploy)

1. Login flow:
   - `POST /api/auth/google` -> `200`
   - `GET /api/user/current-user` -> `200`
2. Payment flow:
   - Order creation succeeds
   - Payment verify succeeds
3. CORS:
   - Calls from `https://hireox.in` succeed
   - Unknown origins rejected

## Silent Failure Modes to watch

- Missing `www.hireox.in` in Firebase authorized domains
- OAuth `origin_mismatch` due stale Google OAuth origins
- Backend `CLIENT_ORIGINS` missing canonical domains
- Env changed without redeploy
- Webhook still targeting old URL

---

# Next.js web service (`web/`): new homepage in front of the legacy client

The Next.js app serves `/`, `/rounds/*`, `/about`, `/sitemap.xml`, `/robots.txt` and `/opengraph-image`. Every other path (`/interview`, `/auth`, `/history`, `/report/:id`, `/pricing`, `/assets/*`) is proxied to the legacy Vite static site. Nothing else changes: the legacy client still calls the API directly.

## Environment

| Variable | Value | When it's read |
|---|---|---|
| `LEGACY_CLIENT_ORIGIN` | the legacy static site's Render URL, e.g. `https://diwakarbhagathireox.onrender.com` | **Build time.** Next bakes rewrites into the build; changing it needs a redeploy. The build fails if it's missing. |
| `NEXT_PUBLIC_SITE_URL` | `https://hireox.in` | Build time (metadata, sitemap) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | same key as `VITE_FIREBASE_APIKEY` | Build time (newsletter form) |
| `SUPPORT_EMAIL` | optional; adds Contact and the email to the footer | Build time |
| `LEGAL_ENTITY` | optional; adds the entity to the footer | Build time |

## Before switching domains

These two gates must be met first. (Signing in now returns to the new homepage; that gate is closed.)

1. **A real sample report is committed.** Without it the homepage shows no product, only text. Run a real interview with someone who agrees to it being shown, save the JSON from `GET https://ox-server-90t3.onrender.com/api/interview/report/<id>` while signed in, then:
   ```bash
   cd web && node scripts/import-report.mjs ~/Downloads/report.json && npm run build
   ```
   The script keeps only role, scores, questions and feedback. The candidate's answers and ids never reach the repo. Read the result before committing it.
2. **Passes work end to end in Razorpay test mode.** With `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` set to test keys on a staging server and `VITE_RAZORPAY_KEY_ID` on a staging client: sign in, buy a Day pass with a Razorpay test card, and check that the navbar shows "Day pass · ends …", an interview starts, and `GET /api/user/current-user` returns `entitlement.passType: "day"`. Then check one signed-out flow: on `/interview`, choose a PDF, press Extract Profile, sign in in the pop-up, and the upload carries on.

## Steps

1. **Find the legacy origin.** Note the Render URL of the current static client (`ox-client.onrender.com` or `diwakarbhagathireox.onrender.com`). Check `https://<it>/history` loads the app.
2. **Create a Render web service:** root directory `web`, Node 22, build `npm ci && npm run build`, start `npm run start`, with the environment above.
3. **Verify on the service's own onrender URL, before touching DNS:**
   - `/` and `/rounds/hr` show the new site; `/rounds/dsa` shows the new 404.
   - `/interview`, `/auth`, `/history`, `/pricing` and `/report/<a real id>` load the legacy app.
   - Google sign-in from `/auth` works.
   - View source of `/` contains "Practise the interview before it counts."
4. **Move the custom domains** `hireox.in` and `www.hireox.in` from the static site to the web service in Render. Re-create the `www` → `hireox.in` 301 on the web service. Repeat step 3's checks on `https://hireox.in`.
5. **Submit one address in the footer newsletter form** and confirm it appears in Firestore `newsletter_subscribers`.

## Don't

- **Don't add a redirect from the legacy static site's onrender URL to `hireox.in`.** The web service proxies to that URL, so a redirect there creates a loop. (This replaces "add 301 to canonical" in *Canonical Domain Enforcement* above for the static site.)

## Rollback

Move `hireox.in` and `www.hireox.in` back to the static site in Render. Nothing else changed.
