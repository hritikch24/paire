# Growth state (durable; update at the end of every session)

Last updated: 18 Dec 2026, Claude (PROMPT 1 session 1).

## Where things are

- Branch **`labs-dec-2026`** in `~/Projects/muse`. Each batch is fast-forwarded to `main` after tests.
- **Batch 1 (live 18 Dec):** /dating-bio/, vibe quiz counts, named page metrics, free tools on Metrics, docs. Functions `trackVisit` and `getMetrics` deployed; `main` at `5e6e714` deployed by Vercel.
- **Batch 2 (deploying 18 Dec):** /conversation-cards/, /date-ideas/, share images, /features/ fix. Needs the same two functions redeployed (new tool events), then a push to `main`.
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

- Website: `node --test apps/web/test/*.test.mjs` (59 tests).
- Functions: in `firebase/functions`, `npm run lint && npm run typecheck && npm test`. Three KraftAI contract tests need `KRAFTAI_SOURCE_DIR` pointing at a KraftAI `origin/main` checkout. The sibling `kanoon-simplified` is on an old branch.
- After adding a content page, run `node apps/web/scripts/site-pages.mjs` (a test fails if you forget).

## Next up

Campaign landing infrastructure (`/c/<slug>/` from a data file), then the north-star and funnel aggregates on Metrics, then Paire Weekend and friend matchmaking (`PRIORITIZED_BACKLOG.md`).
