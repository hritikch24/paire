# Zero-cost architecture for growth work (18 Dec 2026)

Budget: **₹0** extra for AI, infrastructure and software. This page explains how growth features stay at ₹0 running cost, and what would cost money.

## Rules

1. **Free tools run in the browser.** Deterministic rules and hand-written content (Date Duet, vibe quiz, bio checker). No model calls, no server work per use.
2. **Static hosting on the existing Vercel project.** New pages are files in `apps/web/site`, built by `apps/web/scripts/build.mjs`. No new project, function or domain.
3. **Counting reuses the existing `/v/` beacon → `trackVisit`.** Each tool step is one small write to an existing sharded daily document (`metricsDays/{day}_{shard}`). No new collection, index or scheduled job.
4. **Paid AI stays off** (`MUSE_PAID_AI_ENABLED=false`). Nothing on this branch reads or changes it.
5. **No new third-party scripts, fonts, SDKs or analytics vendors.** No cookies.
6. **No billed Claude API.** Work runs in the owner's Claude Code subscription only. No `ANTHROPIC_API_KEY` or other paid-AI variables are exported in this shell (checked 18 Dec, names only).

## Cost of this branch

| Item | New cost |
|---|---|
| /dating-bio/ page (about 30 KB of HTML, JS and CSS) | ₹0 (static, within the existing Vercel plan) |
| Tool step counts | Firestore writes: at most one per step per page load, only when a visitor acts. Same per-write price as existing page counts. **Assumption:** negligible at current traffic. Watch the Firebase usage page after deploy. |
| Larger page list (`SITE_PAGES`, 51 entries) | ₹0. A bounded list: unknown paths still count as "other", so documents can't grow without limit. |
| Dashboard tool section | ₹0. Reads documents that `getMetrics` already reads. |

## What would cost money (not done; needs approval)

- Re-enabling paid AI for bios, openers, matching or selfie checks.
- Any new vendor (heat maps, A/B tools, email marketing, SMS).
- Firebase scheduled jobs that scan member collections daily (reads scale with members).
- Paid search or social ads (owner decision; separate from this repo).

## Skills and plugins vetting

No external skill or plugin was installed this session. The work used tools already on the machine (node, the Firebase emulators' dependencies, the local Chrome extension for a localhost check).

Before installing anything later:
- Read its SKILL.md and every script.
- Check the licence.
- Pin a version or commit.
- Reject install scripts that fetch remote code, ask for credentials, or change shell profiles.
- Record the decision here.
