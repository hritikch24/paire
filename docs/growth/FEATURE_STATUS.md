# Paire feature inventory (18 Dec 2026; New Year release rows added 22 Dec 2026)

Status key:
- **LIVE**: on production and usable by members.
- **BETA**: live, but labelled as a trial or limited.
- **PARTIAL**: live with parts switched off or missing.
- **PLANNED**: built on a branch or specified, not on production.
- **INACTIVE**: exists but switched off or out of season.
- **DEPRECATED**: being removed.

Source is the evidence. Where a row says "assumption", nobody has re-checked it in the browser this session. Marketing may promote only LIVE rows, using the claim limits in `PRODUCT_FACTS.md`.

| Feature | Status | What it is | Source |
|---|---|---|---|
| Browser app at paire.in/app | LIVE | Expo web app; sign up with Google or email | live site 18 Dec; `apps/muse-mobile` |
| Native Android / iOS apps | INACTIVE | Paused by owner order; web only | CLAUDE.md |
| Sparks (likes with a note) | LIVE | Every like can carry a note, screened before delivery | live /features/ |
| Free daily allowance | LIVE | 10 likes + 1 Super Like a day free | live /features/, `docs/sharing-and-browser-push.md` |
| "Likes you" reveal | LIVE | Anonymous count free; Plus reveals likers and notes | live /features/ |
| Women-first controls | LIVE | Notes-only likes, I'll message first, incognito, private photos, same intentions only, speaks my language (all free) | live /features/ |
| Discovery: People, Vibe First | LIVE | Photo cards; personality-first with photo reveal | live /features/ |
| Duos (double dates) | LIVE | Two friends match with another pair; four-person chat | `docs/product/duos-prd.md` (built 28 Sep), live /features/ |
| Blind date mode | LIVE (assumption) | Chat-first mode | live /features/ text; `SwipeDeck.tsx` |
| Discover shortcuts (Vibe match, Metro…) | LIVE | Labelled entry points, opt-in introductions | `docs/discovery-introductions-release.md` (27 Nov) |
| Paire Weekend | LIVE | Opt-in weekend introductions by shared activity and city; shared activities only; no times or places; ends Monday | `/app/?explore=weekend`, `firebase/functions/src/introductions.ts`, `docs/discovery-introductions-release.md` |
| Friend introductions | LIVE | Introduce two people you know (matches or Duo partner); both must say yes; introducer never told the outcome; opt-out; 3 a day; 30-day pair cooldown | `/app/?explore=friends`, `firebase/functions/src/friendIntros.ts` |
| Stranger Meet, New Year edition | LIVE, date-gated | Opt-in fourth introduction mode (`/app/?explore=newyear`) and public page /stranger-meet/; up to 3 plans and 1 of 12 cities; shared plans only; nothing hosted or checked; open 20 Dec 2026 to 2 Jan 2027 IST, plans expire 3 Jan | `docs/PRD-stranger-meet-2026.md`, live site 22 Dec |
| Delete both accounts together | LIVE | Either person in a chat asks; the other has 24 hours; both sign in fresh first; a decline starts a 7 day cooldown | `docs/web-changes.md` 22 Dec, `firebase/functions/src/index.ts` |
| Optional mobile number | LIVE | Skippable step and a Settings row; private, unverified, no code or text sent | `docs/web-changes.md` 22 Dec, live /privacy/ |
| Event rooms | LIVE | Released 27 Nov with 44 functions | `docs/event-rooms-release.md` |
| Work Circles | LIVE | Self-declared work-sector badge, browser only | `docs/work-circles.md` |
| Wedding Nods | LIVE | Private interest signals between guests at the same wedding | `docs/wedding-nods.md` |
| Where life's at answers + Indians abroad pages | LIVE | Optional answers; /indians-abroad/ hub returns 200 | `docs/PRD-growth-positioning-dec-2026.md`, live site |
| Trust & privacy page | LIVE | /trust/ | positioning PRD, sitemap |
| Paire AI: bio help, icebreakers | PARTIAL | Built-in rule-based generators; paid LLM calls off (`MUSE_PAID_AI_ENABLED=false`) | `docs/firebase-cost-controls.md` |
| Paire AI: AI matching rerank | INACTIVE | Rules ranking only while paid AI is off | `docs/firebase-cost-controls.md` |
| Chat scam warnings | LIVE | Rule-based warnings for money, OTP and link messages; paid second opinion off | `docs/firebase-cost-controls.md`, `docs/safety.md` |
| Photo check (server selfie, Gemini) | INACTIVE | New checks report unavailable; existing badges keep their expiry | `docs/firebase-cost-controls.md` |
| Browser photo comparison | LIVE | On-device face comparison, opt-in; grants no trusted badge | `docs/browser-photo-check.md` |
| Email confirmation, disposable inboxes blocked | LIVE | Needed before likes and chat | live /features/ |
| Report, block, unmatch | LIVE (free) | Reporting also blocks by default | live /pricing/, `docs/safety.md` |
| Profile share links | LIVE | Sign-in required to view | `docs/sharing-and-browser-push.md` |
| Browser push reminders | LIVE | Opt-in | `docs/sharing-and-browser-push.md` |
| Paire Plus passes (Day → Lifetime) | LIVE | ₹59 to ₹3,699 | live /pricing/ 18 Dec |
| Unlimited Chat | LIVE | ₹79 once | live /pricing/ 18 Dec |
| ₹3,999 / ₹5,999 plans | PLANNED (stopped) | Local branch `pricing-dec-2026` only; stopped by owner 17 Dec | agent report |
| Date Duet (Paire Lab 01) | LIVE | Two-person first-date planner by link | live /date-duet/ |
| Dating vibe quiz | LIVE | 1-minute personality quiz; step counts added on this branch | live /vibe-quiz/ |
| Dating bio checker (Paire Lab 02) | LIVE | /dating-bio/, deployed 18 Dec | live site |
| Conversation cards (Paire Lab 03) | LIVE | /conversation-cards/: 8 decks, 64 questions, shareable deck links | `apps/web/site/conversation-cards/` |
| Date ideas (Paire Lab 04) | LIVE | /date-ideas/: idea types by city, budget, setting, time, comfort; links to Date Duet | `apps/web/site/date-ideas/` |
| Christmas & New Year 2026 | LIVE, date-gated | Deployed 17 Dec; shows on the homepage and in the app from 20 Dec to 2 Jan IST. Price offers not included (need owner approval) | `docs/web-changes.md` 17 Dec, `docs/PRD-christmas-newyear-2026.md` |
| Diwali Together | INACTIVE | Ended 10 Nov 2026; registry says do not promote | registry, build `diwaliOpen()` |
| Garba Nights page | INACTIVE (assumption) | Navratri season over; the page is still built | `apps/web/scripts/build.mjs` |
| First-party visit counts and owner Metrics | LIVE | Cookieless counts; owner page at /metrics | `firebase/functions/src/metrics.ts` |
| Per-page counts for all site pages, tool step counts | LIVE | Functions deployed 18 Dec | `docs/web-changes.md` |
| Vouch for a friend (Paire Lab 05) | LIVE | Consent-based, nothing stored | `apps/web/site/vouch/` |
| Love language quiz (Paire Lab 06) | LIVE | Reflection quiz, original questions; not the book's assessment; answers stay in the browser | `apps/web/site/love-language-quiz/`, `apps/web/site/lab/` |
| Texting style quiz (Paire Lab 07) | LIVE | Reflection quiz with tips to keep a new chat going; answers stay in the browser | `apps/web/site/texting-style-quiz/`, `apps/web/site/lab/` |
| Funnel steps on Metrics (like, note, checkout) | LIVE | Derived from existing records; note text never read | `firebase/functions/src/metrics.ts` |
| North star and growth funnel on Metrics | LIVE | Counts only, minimum cohort 20 | `firebase/functions/src/lib/growthMetrics.ts` |
| Campaign landing pages (/c/<slug>/) | LIVE | Data-driven, validated, noindex; see CAMPAIGN_CONTRACT.md | `apps/web/content/campaigns.mjs` |
| Meta Pixel | INACTIVE unless configured | Only when `PAIRE_META_PIXEL_ID` is set | `apps/web/scripts/build.mjs` |
| CC Avenue | INACTIVE | Not used; owner rule: never touch | owner rule |
