# PRD: Stranger Meet, New Year edition (2026-27)

Written 22 Dec 2026 on branch `stranger-meet-2026-12`, built from `origin/main` 85d81f9. Owner request: "Stranger Meet: New Year edition", a fancy premium experience that is "a few steps from getting your Paire". Nothing here is deployed. Section 11 lists what the owner must decide or do before it can go live.

## 1. What it is, and what it is not

**It is** a free, optional, date-gated edition of Paire for adults 18+. A member picks up to three broad New Year plans and one of twelve cities. If another eligible adult in the same city picked at least one of the same plans, Paire introduces the two. Each chooses whether to connect. If both do, they match and chat under Paire's usual rules.

**It is not**

- An event, a booking, a ticket, a host or a venue guarantee. Paire does not host, organise, book or check anything, and nobody from Paire attends a meet-up.
- A vetting service. Paire does not check parties, hosts, venues or the people who join beyond its usual account checks (confirmed email, bans, blocks, preferences).
- A promise of an introduction, a match or company. It depends on who else picks the same plan in your city.
- A new way to see who is on Paire. Nobody sees a list of members, a count, or who has joined.

**Window.** Sun 20 Dec 2026 to Sat 2 Jan 2027 inclusive, India time (the same window as the Christmas and New Year layer, `docs/PRD-christmas-newyear-2026.md`). The brief wrote "2 Jan 2026 IST" next to "(2027-01-02)"; the date in the parenthesis is the one built. Plans end at 3 Jan 2027 00:00 IST.

## 2. Choosing the engine (design justification)

The brief allowed Event Rooms or the discovery introductions engine. The lightest correct design is **a new mode, `newyear`, in the introductions engine** (`firebase/functions/src/introductions.ts`, `discoveryIntroduction`).

| | Event Rooms | Introductions engine, new mode (chosen) |
|---|---|---|
| Unit | One operator-published room per real event, with a listing page | One pool per city and edition; nothing to publish |
| Who creates it | The owner, by hand, per event (needs a real host, venue, date) | Members, by joining; no operator step |
| Fit | A specific gathering that exists | "People who want a similar New Year plan in my city" |
| Brief's honesty rule | A room implies a real event that Paire has verified exists; the owner said not to create or publish listings | No event is implied; two people are introduced |
| Backend | Rooms, listings, deck, admin publishing | One new pool collection + one TTL rule; no new callable, no new rules |
| Reuse | Deck swiping is the wrong interaction for "pick a plan, then wait" | Reuses join, leave, pass, mutual-consent ticket, `review()` eligibility, block checks, match creation and the Weekend precedent |
| Cost to roll back | Unpublish rooms | Stop deploying the entry points; plans expire by themselves |

What was added to the engine: the mode name; a join check that the edition is open; a city and 1 to 3 plans check; a pool `newYearIntroMembers`; bucket `newyear-2026|<city>`; shared-plans intersection (only plans both picked are ever shown); deletion on account purge. Everything else (eligibility, blocks, preferences, consent, match creation) is the existing code path, not a copy.

If the owner later wants real, hosted New Year events, Event Rooms is the right tool for those and can sit beside this. Nothing here blocks it.

## 3. Member experience

Entry points, all date-gated to the window and web-only (the native apps are unchanged):

1. **Discover**: a closable gradient card above the festive banner ("New Year edition · Stranger Meet"). Closing it is remembered in that browser only.
2. **Web welcome screen**: a hero card before sign-in. Tapping it keeps the member on the sign-in flow and then opens Stranger Meet (`/app/?explore=newyear`). Nothing is saved until the member joins.
3. **Public page** `/stranger-meet/` (`apps/web/site/stranger-meet/`), linked from the homepage's festive section and the footer: explains the edition and opens the app with UTM tags.
4. **Deep link** `/app/?explore=newyear`.

Flow, headed "You're a few steps from your Paire.":

1. **Plan**: pick up to three of Midnight countdown, Dinner or chai, Lights walk or market, Party or get-together. Picking "Party" shows a safety note.
2. **City**: one of the twelve introductions cities, preselecting the profile city when it is on the list.
3. **You're in**: the real state from the server. Either "waiting" (an honest empty state: nobody in your city has picked the same plan yet, nothing happens until someone does), a pending introduction (profile card with the shared plans only, *Connect* or *Pass*), or matched (go to chat). *Edit* and *Leave* are always available; *Share* sends the public page link.

Premium details: a gradient hero with a countdown pill ("N days to New Year's Eve", a calendar fact), a step bar, tappable plan tiles with pressed states and `aria-pressed`, 52 px tap targets, reduced-motion respected, dark-mode safe tokens.

## 4. Safety

- **18+ everywhere**: on every step, the public page and the page's structured data (`suggestedMinAge: 18`). Accounts are already 18+ gated.
- **Public places, tell a friend, own transport, leave any time, report anyone** are shown on the screen (`STRANGER_MEET_SAFETY`) and on the public page.
- **Party or get-together** conflicts with "public places only". It stays because the owner listed it, but the app says: "Paire doesn't check any party or host. If it's at a private home, meet first somewhere public instead, and take a friend." **Owner decision (section 11): keep, or drop it for the first edition.**
- No times and no places are asked for or stored, so Paire never holds a venue or an address.
- Existing protections apply unchanged, because `review()` is the same code the other modes use: both people need a confirmed email and to be visible in Discover; members who are hidden, incognito or "notes only" are never introduced; each person's own preferences (gender, age, distance) are checked both ways; anyone either person has blocked, matched with or already swiped on is skipped; report and block stay free.
- Paire cannot know what happens after two people connect. The copy says so; it never says "safe", "verified" or "vetted".

## 5. Data collected

One document per member while they are in: `newYearIntroMembers/{uid}`.

| Field | Meaning |
|---|---|
| `bucket` | `newyear-2026|<city>`, used to find people in the same city |
| `city`, `picks`, `edition` | The member's choices (1 to 3 of four fixed plan ids) |
| `cursor`, `peer`, `ticket`, `accepted` | Introduction state, same as the other modes |
| `until`, `expireAt` | End of the edition, 3 Jan 2027 00:00 IST |

- **Not on the profile, not in discovery, not in any feed.** The other person sees the member's profile card and only the plans both picked.
- **Who can read it:** nobody on the client. Introduction pools are default-deny in `firestore.rules`; only the Cloud Function reads or writes them. A rules test asserts this (`firebase/test/newYear.rules.test.ts`).
- **When it is deleted:** on *Leave*; on account deletion (`purgeUserData` now deletes it explicitly, with an integration test); at the close of the edition (`until` stops it at the close; the Firestore TTL on `expireAt` removes the document afterwards, `firestore.indexes.json` fieldOverride).
- **Introduction history** (`introHistory`, so the same pair is not introduced twice) is the existing mechanism, unchanged.
- **Public page:** saves nothing. The anonymous visit counter (no cookies, no IP, no user id) counts the page view by source and two button taps (`meet_app_opened`, `meet_shared`). No choices are sent.
- **No new third party, no location, no notification.**

The public copy of this is the "What Paire keeps" section and FAQ on the page, and the one-line `STRANGER_MEET_DATA_LINE` in the app. **Owner action: privacy review of this section and of `privacy.html` before deploy** (the policy already covers "choices you make in features such as introductions"; confirm that wording is enough).

## 6. Expiry

- **Client:** `strangerMeetOpen()` (the festive window). Outside it the entry cards disappear and the route shows "The New Year edition has ended. Any plans have been cleared."
- **Server:** `newYearOpen(now)` is checked on every join; outside the window the callable returns `failed-precondition`. Existing plans stop matching at the close even if the TTL has not run yet (integration test: no match is created at or after 3 Jan 00:00 IST).
- **Firestore TTL** on `newYearIntroMembers.expireAt` removes the documents. TTL is not instant (it can lag by hours or days), so correctness never depends on it.
- **Website:** `closeStrangerMeet()` in the build strips the open blocks, the FAQ markup and the app deep link after 2 Jan IST, swaps the title and description, and leaves one H1. The page script does the same at run time for an older build. The sitemap and `llms.txt` entries are dropped by the same date check. The page also stays correct before 20 Dec ("Opens 20 December").

## 7. Honest copy rules (and what was declined)

Rules applied to every string, enforced by tests that read the source (`__tests__/strangerMeet.test.ts`, `apps/web/test/stranger-meet.test.mjs`):

- No counts of people, no "X nearby", no "N joined", no fake urgency ("last chance", "only N left"), no testimonials, no ratings.
- The countdown to New Year's Eve is a calendar fact, never an audience claim.
- No "verified", "vetted", "screened", "safe", "guaranteed".
- No promise of an introduction, a match or company; "depends on who else picks the same plan in your city".
- Never "event", "tickets", "book" in a way that implies Paire arranges anything. No schema.org `Event`, `Offer` or `Review` markup.
- The empty state says nobody has picked the same yet and that nothing happens until someone does.

Declined or changed from the brief:

- "Premium" is kept to design. No claim such as "exclusive" or "curated" is used, because nothing is curated.
- "Party or get-together" kept, with the safety note above, rather than "house-party-style" copy.
- No bots, seed profiles, fake attendees or "people going" counts. With no liquidity an honest empty state is the correct outcome in a quiet city.

## 8. Success metrics (existing funnel only, nothing new built)

No new dashboard, event schema or Metrics panel was built. What the owner can already read:

| Question | Where | How |
|---|---|---|
| Did people find the page? | Owner Metrics, anonymous visits | Page `stranger-meet`, split by source (`utm_source`: `stranger-meet`, `home`, `page-share`, any link the owner tags) |
| Did the page lead into the app? | Same, tool events | `meet_app_opened` (button taps to the app), `meet_shared` |
| Did new members come from it? | Metrics "New members, step by step" (sent a like or note, matched, messaged), compared with the week before | Aggregate only: the visit counter and the accounts are not linked person by person |
| How many are in right now? | Firestore console, count query on `newYearIntroMembers` where `until > now` | Owner-only; shows a current total, not a history (documents are deleted at the close) |
| Did anyone connect? | Firestore console, count query on `matches` where `source == "newyear"` | Persistent while the matches exist |
| Is a city starved? | Same query grouped by `city` (count queries per city) | Tells the owner where to promote |

Proposed decision thresholds (owner to confirm or change; these are not claims to make publicly):

- **Worth repeating** (for example for Valentine's Day) if, by 2 Jan, there is at least one `newyear` match in a majority of the cities where the page was promoted, and members who matched messaged each other (existing "messaged" step).
- **Needs a different approach** if most plans sit in a city with fewer than two members on the same plan: that is a liquidity problem, not a copy problem, and the answer is promotion in fewer cities, not more features.
- **Stop early** if any report is filed about a Stranger Meet introduction that points to a design flaw (section 4); the entry cards can be turned off with a redeploy (section 10).

Joins over time are not reconstructable after the TTL. If the owner wants a daily history, take the count on 22, 25, 28, 31 Dec and 2 Jan by hand. Adding a counter would be a backend change this brief did not include.

## 9. Risks

| Risk | Mitigation |
|---|---|
| **Liquidity.** A cold start in a quiet city leaves a member waiting | Honest empty state, Share, Edit and Leave; no inflated promise anywhere; promote in the biggest cities first |
| **Safety of meeting a stranger, especially at a party** | Section 4. Public-place guidance on every step; owner decision on keeping Party |
| **Reads as an event** | Repeated "Paire doesn't host events, book tables or check venues"; no event schema; no dates/times/places collected |
| **Privacy of plan data** | Server-only collection, no profile exposure, deleted at leave, at account deletion and at the close |
| **Stale after 2 Jan** | Server refuses joins; build strips the page; client hides entries; TTL clears documents |
| **Shared files** | `ExploreDiscoveryScreen.tsx` now imports the city list from `data/introCities.ts` instead of defining it, and `DiscoverScreen.tsx` / `WelcomeScreen.tsx` gain one card each. Small diffs, noted for merging with the other branches |

## 10. Rollout and rollback

- **Deploy order** (owner): Firebase functions `discoveryIntroduction`, `deleteAccount`, `onAuthUserDeleted`, `trackVisit` and the Firestore index/TTL rule; then the website and browser app (Vercel). Deploying the web first would show entry points that fail with "isn't open right now" or an unknown-mode error for the callable.
- **Before deploying the TTL index**, confirm in the Firebase console that the field override for `newYearIntroMembers.expireAt` is accepted. It is additive.
- **Rollback**: redeploy the previous web build (entry points vanish; existing plans expire at the close or are deleted by TTL); redeploying the previous functions makes the callable refuse the `newyear` mode. No data migration.
- Nothing in this branch touches payments, prices, presence, paid chat or any runtime flag, and no native code changed.

## 11. Owner decisions and actions before deploy

1. **Approve the deploy** of functions, rules/indexes and the web build, and of the marketing manifest change (`/stranger-meet/` is recorded as `do_not_use` for marketing until you say otherwise).
2. **Privacy review** of section 5 and the public page's "What Paire keeps".
3. **Party or get-together**: keep with the safety note, or remove for this edition.
4. **Window**: confirm 20 Dec to 2 Jan 2027 IST (the brief's "2 Jan 2026" was read as 2 Jan 2027).
5. **Cities**: the twelve existing introductions cities; confirm or trim.
6. **Event Rooms**: do not publish any real listing for this edition unless a real host and venue exist.
7. **Promotion**: only after the functions are live, and in cities where members can realistically overlap.

## 12. Verification plan

- Functions: `npx tsc -p tsconfig.build.json --noEmit`, `npx eslint` on changed files, `npx jest test/newYear.test.ts test/weekend.test.ts test/metrics.test.ts` (window edges in IST and UTC, picks validation, shared plans, page and event keys).
- Emulator integration (isolated-port harness, Node 20): `introductions.integration` new describe, 4 tests (full flow on a shifted clock, city and Weekend isolation, closed before 20 Dec and at or after 3 Jan 00:00 IST, purge erases the plan).
- Rules: `firebase/test/newYear.rules.test.ts`.
- Mobile: `npx tsc --noEmit`, `npx jest __tests__/strangerMeet.test.ts __tests__/strangerMeetScreen.test.tsx`, then the full suite.
- Web: `node --test apps/web/test/*.test.mjs`.
- Not verified on a real device, in Safari, or against production; no SMS or live listing is involved.
