# Growth state (durable; update at the end of every session)

Last updated: 22 Dec 2026, Claude (growth lead, docs only).

## Where things are

- Branch **`labs-dec-2026`** in `~/Projects/muse`. Each batch is fast-forwarded to `main` after tests.
- **Batch 1 (live 18 Dec):** /dating-bio/, vibe quiz counts, named page metrics, free tools on Metrics, docs. Functions `trackVisit` and `getMetrics` deployed; `main` at `5e6e714` deployed by Vercel.
- **Batch 2 (live 18 Dec):** /conversation-cards/, /date-ideas/, share images, /features/ fix (`main` `19174cd`; functions redeployed; IndexNow 200 for 63 URLs).
- **Batch 3 (live 18 Dec, `main` `d1f7747`):** campaign pages `/c/fix-your-bio/` and `/c/winter-first-dates-delhi/` from `apps/web/content/campaigns.mjs` (see `CAMPAIGN_CONTRACT.md`).
- **Batch 4 (live 18 Dec, `main` `9024366`):** north star and growth funnel on Metrics (see `ANALYTICS_EVENTS.md`). **First reading:** north star 0, and 11 of 11 member chats are one-way. See `BUSINESS_ANALYSIS.md` §1a and owner decision #7 in `PRODUCT_REQUESTS.md`.
- **Batch 5 (live 18 Dec, `main` `03f1016`):** optional city field on onboarding's Basics step (#8).
- **Batch 6 (live 18 Dec, `main` `5651cb6`):** Date Duet link tags and next-step links.
- **Batch 7 (live 18 Dec, `main` `e5c985c`):** `/vouch/` (Vouch for a friend, Lab 05); functions redeployed.
- **Batch 8 (live 18 Dec, `main` `50eb390`):** Metrics funnel steps: sent a like, sent a note, matched, messaged, two-way chat; checkouts opened vs paid (PRODUCT_REQUESTS #6). First reading: 250 of 371 new members liked, 36 matched, 4 messaged, 0 two-way; 29 checkouts opened, 14 paid.
- **Batch 9 (live 18 Dec, `main` `50e23f5`):** `/love-language-quiz/` (Lab 06) and `/texting-style-quiz/` (Lab 07) on one shared quiz engine (`apps/web/site/lab/`). Reflection quizzes; answers stay in the browser.
- **Batch 10 (live 18 Dec, `main` `512ef6c`):** Paire Weekend, a third opt-in introduction mode (`/app/?explore=weekend`): up to three activities and a city for this weekend; introductions show shared activities only. Functions `discoveryIntroduction`, `deleteAccount` and `onAuthUserDeleted`, plus the `weekendIntroMembers` TTL in `firestore.indexes.json`.
- **Batch 11 (live 18 Dec, `main` `5521c5a`):** friend introductions (Matches → Friend introductions, `/app/?explore=friends`). New function `friendIntroduction`; `deleteAccount` and `onAuthUserDeleted` redeployed; `friendIntros` TTL in `firestore.indexes.json`.
- **22 Dec release (`release-2026-12-22`, `main` `d86013f`, live):** Stranger Meet New Year edition, delete both accounts together, optional mobile number, web UI polish. Marketing was cleared to promote them on 22 Dec (docs only, see `CHANGELOG.md`). Open gaps for the product team are in `PRODUCT_REQUESTS.md` #10. Promotion ends 2 Jan 2027.
- Handoff docs: `docs/growth/` (start with `MARKETING_HANDOFF.md` and `PRIORITIZED_BACKLOG.md`).

## How to deploy a batch (owner approved on 18 Dec)

1. Run the tests (below) and the web build.
2. Copy the git-ignored `~/Projects/muse/firebase/functions/.env` into the worktree's `firebase/functions/`. It has `MUSE_PAID_AI_ENABLED=false` and `FUNCTIONS_REGION=us-central1`.
3. `firebase deploy --only functions:trackVisit,functions:getMetrics --project muse-352ba --non-interactive`, then delete the copied `.env`.
4. `git push origin labs-dec-2026:main` (Vercel deploys), wait for the new URL to return 200, then `node apps/web/scripts/indexnow.mjs`.

## Rollback

- Website: revert the batch commit on `main` (Vercel redeploys). The tool pages disappear; nothing depends on them.
- Functions: redeploy `trackVisit` and `getMetrics` from the previous `main`. Stored `tools.*` fields are ignored by older code.

## Open decisions for the owner

See `PRODUCT_REQUESTS.md`: #1 Metrics exposure, #2 outreach automation. (#4 deploy was approved by the owner on 18 Dec.)

## How to test

- Website: `node --test apps/web/test/*.test.mjs` (76 tests).
- App: in `apps/muse-mobile`, `npx jest --runInBand`, `npx tsc --noEmit`, `npm run lint`.
- Introductions (emulator): from the repo root, `firebase emulators:exec --project demo-muse --only firestore "cd firebase/functions && npx jest -c jest.integration.config.js integration/introductions.integration.test.ts --runInBand"`.
- Functions: in `firebase/functions`, `npm run lint && npm run typecheck && npm test`. Three KraftAI contract tests need `KRAFTAI_SOURCE_DIR` pointing at a KraftAI `origin/main` checkout. The sibling `kanoon-simplified` is on an old branch.
- After adding a content page, run `node apps/web/scripts/site-pages.mjs` (a test fails if you forget).

## Next up

Owner decisions #7 (E3 option A: the women-reply-free switch) and #1 (Metrics exposure). Then server-side counters for first like, first note and checkout started (#6), and the in-app tools in #9. Then Paire Weekend, friend matchmaking via Duos and the onboarding review (`PRIORITIZED_BACKLOG.md`).
