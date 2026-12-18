# Paire product and technical audit (18 Dec 2026)

Scope: repository `muse` at `origin/main` `a78ee14` (worktree branch `labs-dec-2026`), the live site https://www.paire.in checked on 18 Dec 2026 19:50–21:00 IST, and existing docs. No production data was read. "Verified" means checked in code or on the live site today; anything else is marked as an assumption.

## Stack (verified)

- **Website:** static pages in `apps/web/site` plus content modules (`apps/web/content/*.mjs`) rendered by `apps/web/scripts/build.mjs` → `apps/web/dist`, hosted on Vercel (a push to `main` deploys production).
- **Browser app:** Expo/React Native web export of `apps/muse-mobile/src`, served at `/app/`. Native Android/iOS are paused by owner order (CLAUDE.md).
- **Backend:** Firebase (project `muse-352ba`): Auth, Firestore, Storage, Cloud Functions v2 (`firebase/functions`, TypeScript), Firestore/Storage rules.
- **Payments:** Razorpay → KraftAI hosted checkout → paire.in (owner rule: never change this flow; CC Avenue is not in use).
- **Analytics:** first-party, cookieless page counts (`/v/` → `trackVisit`), Date Duet step counts, an owner Metrics page (`/metrics?key=admin`), signup funnel screen, optional Meta Pixel (only when `PAIRE_META_PIXEL_ID` is set).
- **Tests:** `scripts/verify.sh` (app lint/typecheck/unit, website node tests, script tests, functions lint/typecheck/unit/build, rules and integration on emulators).

## Baseline (verified 18 Dec)

| Check | Result |
|---|---|
| Website tests (`node --test apps/web/test/*.test.mjs`) | 42/42 pass before changes |
| Functions unit tests | 426/426 pass when `KRAFTAI_SOURCE_DIR` points at KraftAI `origin/main`; 3 contract tests fail against the local `kanoon-simplified` checkout because it sits on the old `feat/paire-gift-plan` branch (environment, not a code bug) |
| Live routes | `/`, `/date-duet/`, `/vibe-quiz/`, `/pricing/`, `/features/`, `/indians-abroad/`, `/app/`, `/sitemap.xml` (60 URLs), `/robots.txt`, `/llms.txt` all 200 in 0.24–0.68 s |
| Paid-AI risk | No `ANTHROPIC*`/`OPENAI*`/`GEMINI*`/`*API_KEY` variables exported in this shell. Backend paid AI is behind a default-off guard (`docs/firebase-cost-controls.md`) |

## Findings

Severity: P0 = fix first (safety, privacy, measurement blind spot), P1 = growth, P2 = polish.

1. **P0 privacy — owner Metrics endpoint is open.** `getMetrics` (`firebase/functions/src/metrics.ts`) only checks `data.key === "admin"`. Anyone can call it and receive first name, gender and city of the newest sign-ups and recent logins, plus revenue totals. A code comment says no sign-in was the owner's call; the build comment says it "needs an allowed Google account", which the code does not enforce. **Not changed** (owner decision). Proposed fix in `PRODUCT_REQUESTS.md` #1.
2. **P0 measurement — most pages counted as "other".** `pageKey` knew 15 hard-coded paths, so all 50 guide, city, comparison, trust, Indians-abroad, Work Circles and Wedding Nods pages were lumped into "other", and the dashboard showed only the top 10 pages. **Fixed on this branch** (generated page allowlist, top 25). Needs a functions deploy.
3. **P0 measurement — the vibe quiz had no step counts.** Only page views. **Fixed on this branch** (`quiz_started`, `quiz_completed`, `quiz_shared`, `quiz_app_opened`).
4. **P1 acquisition — no tool for the biggest "dating profile" search intent.** Paire has a planner (Date Duet) and a quiz, but nothing for "dating bio" searches, where free tools are generic AI generators with no India or Hinglish focus (see `COMPETITOR_ANALYSIS.md`). **Built on this branch:** `/dating-bio/`.
5. **P2 content freshness — the live features page still describes Diwali Together (24 Oct – 10 Nov 2026) as a current seasonal edition.** Change it to past tense or link the Christmas & New Year edition. (Content module, not done here.)
6. **P2 dev environment — contract tests depend on a sibling checkout.** Worktrees outside `~/Projects` fail three tests unless `KRAFTAI_SOURCE_DIR` is set. Documented in `STATE.md`.
7. **P2 sharing — `/vibe-quiz/` and `/dating-bio/` use the generic site `og-image.png`.** A dedicated card per tool would share better on WhatsApp (Date Duet has one).

## Strengths worth keeping (verified)

- Women-first privacy controls are free and enforced on the server (features page and `PROJECT_STATE.md`).
- Contact details in chat are paused for confirmation, and notes are screened.
- Photo verification is a separate check and the site says so honestly.
- Analytics are cookieless and count-only: no IPs, user IDs or typed content.
- Paid AI is off by default with free fallbacks, so the running cost is near zero.

## Not audited in this session (assumptions)

- Live sign-up, onboarding, Discover and chat in the browser (earlier QA is in `docs/qa-2026-10-17.md`; re-run on emulators per `docs/web-preview.md` before any onboarding change).
- City-level member density (needs owner Metrics or an approved aggregate query; no production data was read).
- Real-payment paths (owner-only).
