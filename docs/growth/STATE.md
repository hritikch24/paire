# Growth state (durable; update at the end of every session)

Last updated: 18 Dec 2026, Claude (PROMPT 1 session 1).

## Where things are

- Branch **`labs-dec-2026`** (from `main` `a78ee14`). Committed locally, **not pushed, not deployed**.
- Worktree used: `/private/tmp/claude-501/s/687660446603/scratchpad/muse-labs`. Scratch space; the branch is what matters.
- Handoff docs: `docs/growth/` (start with `MARKETING_HANDOFF.md` and `PRIORITIZED_BACKLOG.md`).

## Done on the branch

- /dating-bio/ (Paire Lab 02), vibe quiz step counts, every site page named in metrics, free tools section on owner Metrics, docs set. Details in `CHANGELOG.md`.

## To ship (owner approval needed)

1. Merge `labs-dec-2026` to `main`. The push deploys the website via Vercel.
2. `firebase deploy --project muse-352ba --only functions:trackVisit,functions:getMetrics`. Until this deploy, the server returns 400 for the new tool events (harmless; nothing is stored) and keeps counting the new pages as "other".
3. After deploy, check:
   - /dating-bio/ returns 200 and is in the sitemap.
   - Metrics shows "Free tools · last 7 days".
   - Submit the URL via IndexNow if that script is in use.

## Rollback

- Website: revert the merge commit on `main` (Vercel redeploys). /dating-bio/ disappears; nothing depends on it.
- Functions: redeploy `trackVisit` and `getMetrics` from the previous `main`. Stored `tools.*` fields are ignored by the old code. Nothing to clean up.

## Open decisions for the owner

See `PRODUCT_REQUESTS.md`: #1 Metrics exposure, #2 outreach automation, #4 deploy.

## How to test

- Website: `node --test apps/web/test/*.test.mjs` (52 tests).
- Functions: in `firebase/functions`, `npm run lint && npm run typecheck && npm test`. Three KraftAI contract tests need `KRAFTAI_SOURCE_DIR` pointing at a KraftAI `origin/main` checkout. The sibling `kanoon-simplified` is on an old branch.
- After adding a content page, run `node apps/web/scripts/site-pages.mjs` (a test fails if you forget).

## Next up

P1-3 Conversation Cards, P1-6 Paire Weekend, P1-7 share images, P1-8 the /features/ Diwali fix (`PRIORITIZED_BACKLOG.md`).
