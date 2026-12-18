# Analytics events (first-party, cookieless)

Everything goes to `POST /v/` (Vercel rewrite → Cloud Function `trackVisit`, `firebase/functions/src/metrics.ts`). The server keeps counts only, by India day, across 10 shards. It stores no IP address, user ID, cookie, typed text, answer or result.

## Page views

Body `{ p: "/path/", n: 1|0, r: referrer-host, s: utm_source? }` is sent by the site-wide visit beacon. The page key comes from `pageKey()`:
- Fixed pages (home, /app/, Date Duet, vibe quiz, legal pages…).
- **New:** every path in `firebase/functions/src/lib/sitePages.ts`. That file is generated from `apps/web/content` plus the hand-built tools by `node apps/web/scripts/site-pages.mjs`. A web test fails if it falls out of date.
- Anything else counts as `other`.

Keys use the path without the outer slashes, with "/" turned into "-" (`/compare/tinder/` → `compare-tinder`).

## Link tags set by the site

- `duet_invite` and `duet_result`: shared Date Duet links.
- `cards_share`: shared conversation cards.
- `vouch_share`: the link inside a sent vouch.
- `quiz_share`: a shared love-language or texting-style quiz result (`?r=<result key>` shows the friend's result; never their answers).
- `c_…`: campaign pages.

## Tool steps

Body `{ p: "/tool/", e: "event" }`. Each event is sent at most once per page load, and never by automated browsers (`navigator.webdriver`). Unknown page and event pairs get a 400 response and are not stored.

| Page | Event | Fires when |
|---|---|---|
| /date-duet/ | duet_started, duet_created, duet_shared, duet_compared, duet_downloaded, duet_app_opened | existing |
| /vibe-quiz/ | quiz_started | "Start the quiz" or "Take it again" |
| /vibe-quiz/ | quiz_completed | own result shown (not when opening a friend's shared result) |
| /vibe-quiz/ | quiz_shared | WhatsApp link or "Share or copy link" |
| /vibe-quiz/ | quiz_app_opened | "Find your … on Paire" |
| /dating-bio/ | bio_checked | "Check my bio" with a non-empty bio |
| /dating-bio/ | bio_example_copied | copy on an example bio |
| /dating-bio/ | bio_prompt_copied | copy on a prompt idea or a first-message idea |
| /dating-bio/ | bio_shared | WhatsApp or "Share or copy link" (shares the page, never the bio) |
| /dating-bio/ | bio_app_opened | any link to /app/ on the page |
| /conversation-cards/ | cards_started | a deck opened (by click or shared link) |
| /conversation-cards/ | cards_completed | the last card of a deck shown |
| /conversation-cards/ | cards_shared | share button or WhatsApp (link holds deck and order only) |
| /conversation-cards/ | cards_duet_opened, cards_app_opened | link to Date Duet / to /app/ |
| /date-ideas/ | ideas_generated | "Show date ideas" (city and choices are not sent) |
| /date-ideas/ | ideas_copied, ideas_shared | copy the list; share the page |
| /date-ideas/ | ideas_duet_opened, ideas_app_opened | link to Date Duet / to /app/ |
| /vouch/ | vouch_created, vouch_copied, vouch_shared, vouch_app_opened | vouch written / copied / sent / app link |
| /love-language-quiz/, /texting-style-quiz/ | quiz_started, quiz_completed, quiz_line_copied, quiz_shared, quiz_app_opened | first answer / result shown / profile line copied / result shared / app link |
| /c/<slug>/ (page key `campaign`) | campaign_cta_clicked, campaign_app_opened | the tool button / any app link on a campaign page |

Storage: `metricsDays/{day}_{shard}.tools.{page}.{event}` (new), and the existing `dateDuet.{event}`. `getMetrics` returns 7-day totals as `tools` and `dateDuet`.

## Business events (server-side, on Metrics)

These are worked out on the server from data Paire already stores, when the owner opens Metrics. There are no new writes and no client events, so the numbers can't be faked from a browser. Code: `firebase/functions/src/metrics.ts` (`readGrowth`) and `src/lib/growthMetrics.ts`. Reused for 15 minutes.

**North star:** members who sent a message in the last 7 days in a conversation where another participant has also written (ever).
- Message reads are projected to `senderId` and `createdAt`, so message text never reaches the code.
- "Has the other person ever written" is a count query.
- Up to 400 conversations active in the last 7 days are checked; the result says `capped` if there were more.

| Prompt event | How it's measured |
|---|---|
| signup_started / signup_completed | Firebase Auth accounts created (30 days) |
| profile_started / profile_completed | `users` doc created / `onboardingComplete` (30-day cohort) |
| mutual_match_created | `matches` created (7 and 30 days), member-to-member only |
| first_message_sent / reciprocal_conversation_started | first two distinct senders in a match's first 12 messages (sender and time only); median time from joining |
| payment_completed / payment_refunded | distinct paying members and refunded or charged-back orders (`src/lib/revenue.ts`, all time) |
| active members | DAU / WAU / MAU from `lastActiveAt` |
| retention D1/D7/D30 | of members who joined long enough ago, the share active at least 1/7/30 days after joining |
| city density | self-declared city of members active in 30 days |
| safety | reports filed in 7 and 30 days (counts only) |

**Server-derived funnel steps (batch 8):** `growth.funnel30.sentLike` / `sentNote` (new members in 30 days who have sent a like / a like with a note; count queries, note text never read), `matched`, `messaged`, `twoWay`, and `growth.checkout30` `{started, paid, rate}` from existing order records (test-mode orders excluded; paid = revenue report rule). Rates appear from 20 people.

**Privacy rules:**
- Every rate, median and city needs at least 20 people (`MIN_COHORT`); smaller groups show "—" or "Smaller cities (grouped)".
- Left out: test, staff, disabled and support accounts, plus the two outreach accounts (matched by SHA-256 hash, so no raw ids are in the code).

## Never collect

Message contents, photos, exact location, quiz answers or results, bio text, names, emails, phone numbers, URL fragments, passwords or tokens. Adding an event means editing `TOOL_EVENTS` in `firebase/functions/src/lib/metrics.ts` and this table, and deploying functions.
