# PRD: Christmas & New Year 2026 on Paire

Written 17 Dec 2026 on branch `xmas-2026`. Owner request: "new stuff in Paire like Christmas offers, Christmas meet, New Year". This document sets the scope first; only the items marked **BUILD** are implemented on the branch. Everything else is a proposal for the owner.

## 1. Constraints this plan follows

- **Web only** (`CLAUDE.md`): website `apps/web/`, browser app `apps/muse-mobile/src/` behind `Platform.OS === "web"`. No native, store billing or native E2E changes.
- **No live money changes.** No change to prices, Razorpay/KraftAI plans, Firestore rules, IAM, Cloud Functions, Functions billing or runtime switches. Any discount is an owner decision (section 5).
- **Truthful copy** (`SEO-MAINTENANCE.md`, `ROADMAP.md`): no user counts, testimonials, "X people nearby", fake urgency or event claims. Paire does not host or organise meetups.
- **Timing.** The season starts 20 Dec. So everything is **date-gated in code**: deploy once before 20 Dec and it switches itself on (20 Dec) and off (after 2 Jan) with nobody touching it.
- **Season window:** **Sun 20 Dec 2026 – Sat 2 Jan 2027, India time, inclusive.** Christmas is Fri 25 Dec; New Year's Eve is Thu 31 Dec. Copy leads with Christmas until 25 Dec and with the New Year from 26 Dec.

## 2. What exists today (read from the code)

Read before the 27 Nov discovery release was merged; since then Discover no longer shows the member-offer banner and new web orders use the fixed catalogue (`config/fixed-catalog.ts`). The `config/` files, not this table, are the source of truth for prices.

| Area | Today | Where |
|---|---|---|
| Website | Static homepage with a dated-campaign mechanism: a section with `data-campaign-until` is hidden by `site.js` after its day and stripped at build by `expireCampaigns()` | `apps/web/site/index.html`, `site.js`, `scripts/seasonal.mjs`, `scripts/build.mjs` |
| Leftover | The live marquee still shows "DIWALI TOGETHER": the build strips the Diwali section but not its marquee item, and `site.js` never sees the removed section. Checked on www.paire.in on 17 Dec | `index.html` line 18 |
| Discover | Swipe deck, Vibe First, Duos, filter chips (Diwali chip gone after 10 Nov), member-offer banner for non-Plus members | `screens/DiscoverScreen.tsx`, `components/MemberOfferBanner.tsx` |
| Profile prompts | "Rapid questions": a client catalogue of question ids and chip answers, saved as `users/{uid}.quickAnswers` (max 6, rules check only list size). Shown on the card (first 2), Vibe First (first 1), profile details (all), note starters and chat fallbacks. Unknown ids are skipped everywhere | `data/rapidQuestions.ts`, `components/ProfileEditors.tsx`, `firebase/rules/firestore.rules` |
| Chat icebreakers | Empty chat shows "Paire AI icebreakers" from `suggestOpeners` (server); local lines (from answers + daily prompt) show only while it loads or if it fails | `screens/ChatScreen.tsx`, `firebase/functions/src/ai.ts` |
| Plus | Regular totals: day ₹49, week ₹150, month ₹570 (60 days), six months ₹1,141.43, annual ₹2,998, lifetime ₹6,424.29, chat ₹70. Eligible members get one fixed 7-day 50% member offer: month ₹285, annual ₹1,499, lifetime ₹3,212.15. Prices live in a contract copied byte-for-byte to the browser, Functions and KraftAI checkout | `config/launch-offer.ts`, `config/member-offer.ts`, `docs/annual-plus-offers.md` |
| Payments | Paire → KraftAI → Razorpay; server recomputes every quote | `docs/ccavenue.md`, `docs/member-offers.md` |
| Precedent | Diwali Together (24 Oct – 10 Nov): opt-in feed filter, server matching, rules, notifications, public page, pop-up. Heavy: backend + rules + deploy | `docs/diwali-together.md` |

## 3. Feature set

Priority order. F1–F4 are **BUILD** (client/content only). F5–F6 need backend work and the owner's yes. F7 is cleanup.

### F1. Festive homepage hero ribbon and section (BUILD)

- **User story:** As a visitor between 20 Dec and 2 Jan, I see that Paire is in the holiday mood and get one clear, honest next step (add my holiday plan) without the page making promises.
- **Screens touched:** `www.paire.in/` only. A small ribbon above the hero H1, a "Christmas & New Year" section right under the hero, and a marquee item. The H1, title, description and structured data do **not** change (permanent SEO copy stays stable; no FAQ/JSON-LD for a hidden section).
- **Behaviour:** static markup ships `hidden`; `site.js` shows it only from 20 Dec to 2 Jan IST (`data-campaign-from` / `data-campaign-until`). After 2 Jan the next build strips the section and its items (`expireCampaigns`). No-JS visitors and crawlers never see it out of season.
- **Data/rules impact:** none.
- **Risks:** layout clutter on mobile (kept to one section, mirrors the Diwali block that already passed 320–1280px checks); stale copy if `site.js` fails to load (markup is `hidden` by default, so it fails closed).
- **Rollback:** revert the commit or redeploy the previous Vercel deployment; or set `data-campaign-until` to a past date.

### F2. In-app festive banner on Discover (BUILD)

- **User story:** As a signed-in member during the season, I see a slim, closable festive note on Discover that invites me to add my holiday plan to my profile.
- **Screens touched:** browser app Discover (under the member-offer banner). One line: "🎄 Christmas on Paire / ✨ New Year on Paire", a short line, *Add my plan* (opens Edit profile) and a close button.
- **Rules:** web only; 20 Dec – 2 Jan IST; hidden once the member has answered the holiday question; *close* is remembered in this browser (`localStorage`), same pattern as offer dismissal. Not a modal: no interruption, never over the notification prompt. No price or offer copy in it.
- **Data/rules impact:** none (reads the member's own profile already in memory).
- **Risks:** stacking with the member-offer banner on short screens (kept to a single compact row); `localStorage` blocked in private mode means it can come back next visit (harmless).
- **Rollback:** revert; it also disappears by itself after 2 Jan.

### F3. "Christmas & New Year plans?" profile prompt: the lightweight "Christmas Meet" (BUILD)

- **User story:** As a member, I can say what I'm up to this season (e.g. "Cake & coffee date", "NYE with friends") so people with the same idea can open with a note about it. As a viewer, I can see it on their profile.
- **What "Christmas Meet" means here:** a self-described plan on the profile, nothing more. It is **not** an event, booking, host, venue list or promise of company. No question about who someone lives with or where.
- **Screens touched:** Edit profile (rapid questions: the seasonal one appears first while the season is open), profile details, swipe card in Vibe First mode, Vibe First card, like-note starters, chat fallbacks. All existing components already render rapid questions, so they pick it up with no screen changes.
- **Options (chips, pick one, optional):** Cake & coffee date · Christmas lights walk · Christmas with family · NYE with friends · Quiet NYE at home · Open to new plans.
- **Data/rules impact:** writes one more `{ questionId: "festive-plans-2026", answer }` entry to the existing `quickAnswers` list. Rules only cap the list at 6; with this the editor can save at most 4. **No rules change.** Server: `suggestOpeners` templates ignore unknown ids; the AI prompt may see "festive-plans-2026: NYE with friends" (harmless); discovery compatibility gives a tiny weight to identical answers (negligible).
- **After the season:** the question leaves the catalogue at the next app load after 2 Jan, so the answer is hidden everywhere (all readers skip unknown ids) and is dropped from Firestore the next time the member saves their profile. Old entries left in Firestore are inert. Optional one-off cleanup script later (admin write: owner OK needed).
- **Risks:** members treating it as an arranged meetup (copy says Paire doesn't host anything; safety link on the homepage section); a tab left open past 2 Jan keeps showing it until reload (acceptable).
- **Rollback:** revert; existing answers then become inert as above.

### F4. Festive icebreakers in chat (BUILD)

- **User story:** As a new match with an empty chat during the season, I get two light holiday openers I can tap and edit, and one of them uses their holiday plan if they shared it.
- **Screens touched:** chat, empty state only, a second suggestion block titled "Festive icebreakers" under the existing AI block (not labelled AI, because these are written lines, not AI output).
- **Behaviour:** web only, 20 Dec – 2 Jan; lines chosen per match (stable, not random each render); Christmas lines until 25 Dec, New Year lines after. Tapping puts the text in the box; nothing is sent automatically.
- **Data/rules impact:** none; no server call, no AI quota used.
- **Risks:** clutter in the empty state (2 short lines only); tone (lines are neutral, no religious assumptions, no pressure to meet).
- **Rollback:** revert; auto-off after 2 Jan.

### F5. "Christmas Meet / NYE Together" edition (PROPOSED, not built)

A Diwali-style opt-in edition: pick days and simple public plans, Discover chip filters to people in the same area with an overlapping day and plan, opt-out anytime.

- **Why not now:** needs `getDiscoverFeed` changes, new settings fields and Firestore rules, notifications, integration/rules tests and a Functions + rules deploy, all before the season starts. F3 delivers most of the value (visible shared plans) with zero backend risk.
- **If the owner wants it for New Year:** reuse the Diwali code paths (`lib/diwali.ts`, `DiwaliTogether.web.tsx`, card maker) with a `newyear-2026` season, 27 Dec – 2 Jan. Rough effort: 1.5–2 days including emulator tests. Needs owner OK for the rules and Functions deploy.

### F6. Festive Plus offer (OWNER DECISION, not built)

All numbers below are **proposed, needs owner OK**. Nothing here is built, and no price, Razorpay/KraftAI plan or Function changes on this branch.

Design: one server-owned value in the shared contract (`config/member-offer.ts`, mirrored byte-for-byte to Functions and KraftAI, parity already tested):

```ts
// proposed, needs owner OK. null = no festive offer.
export const FESTIVE_OFFER = { id: "festive-2026", startsAt: "2026-12-20T00:00+05:30", endsAt: "2027-01-03T00:00+05:30", percent: null as null | 50 | 60 };
```

`getLaunchOffer` would return it, `createPlusOrder` and KraftAI would validate it like the member offer, and the browser would only ever display the server's quote (never a client-side price).

| Option | What changes | Proposed totals | Backend work | Recommendation |
|---|---|---|---|---|
| A. Festive wording only | The existing 50% member offer gets holiday copy while the season is open | Unchanged: month ₹285, annual ₹1,499, lifetime ₹3,212.15 | None (copy only) | **Recommended**: zero pricing risk over the holidays |
| B. One more festive offer | Members whose 7-day offer already expired get one new 7-day 50% offer during the season (today expired offers never return) | Same 50% totals as A | `getLaunchOffer` respawn rule + new campaign id in KraftAI validation; Functions + KraftAI deploy | Only if the owner wants a re-engagement push, and only if deployed by 19 Dec |
| C. Deeper festive discount | New 60% tier for the season | month ₹228, annual ₹1,199.20, lifetime ₹2,569.72 (integer paise) | New tier in all three contract copies, KraftAI + Functions deploy, new price version | Not recommended over the holidays |

Copy rules for any option: total price shown, no fake countdown, no "only X left", no auto-renewal, payment never guarantees a match.

### F7. Cleanup found while scoping (BUILD for the marquee; proposal for FAQ)

- **Marquee leftover (BUILD):** remove the stale "DIWALI TOGETHER" marquee item and scope campaign items to their campaign (`data-campaign-item="<section id>"`) so one expired campaign can't hide or leak another's items.
- **Diwali FAQ (proposal):** the homepage FAQ and JSON-LD still describe Diwali Together (past dates, accurate but stale). Removing it touches structured data, so it belongs with the held SEO release. Owner/SEO decision.

## 4. Out of scope

Push/email campaigns, paid ads, new public pages (`/christmas/`), invitation-card maker, sitemap/llms.txt entries, native app, any change to who can see whom.

## 5. Owner decisions needed

1. **Offer:** A (recommended), B or C, or none. If B or C, it must be deployed by 19 Dec.
2. **Deploy:** merge `xmas-2026` to `main` (Vercel production) before 20 Dec. Without a deploy nothing appears; after deploy everything is date-gated.
3. **F5 edition for New Year:** yes/no.
4. **Diwali FAQ removal:** now, or with the held SEO release.

## 6. Verification plan

- Website: `node --test apps/web/test/*.test.mjs` (new `festive.test.mjs` covers build-time expiry and scoping; baseline has 3 known date/env failures). Manual: homepage at 320/390/1280px with the clock inside and outside the window.
- App: `apps/muse-mobile/__tests__/festive.test.ts` (window edges in IST, phase switch, icebreaker selection). Full `./scripts/verify.sh` needs `apps/muse-mobile/node_modules`, which this machine doesn't have; run it before merging.
- Browser check on local emulators only (`docs/web-preview.md`); no production accounts or payments.

## 7. Rollback summary

Every built item is client-side and date-gated: it turns itself off after 2 Jan. To stop early, revert the branch's commits on `main` (Vercel redeploys) or promote the previous Vercel deployment. No data migration, rules or Functions to roll back.
