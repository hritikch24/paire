# Analytics events (first-party, cookieless)

Everything goes to `POST /v/` (Vercel rewrite → Cloud Function `trackVisit`, `firebase/functions/src/metrics.ts`). The server keeps counts only, by India day, across 10 shards. It stores no IP address, user ID, cookie, typed text, answer or result.

## Page views

Body `{ p: "/path/", n: 1|0, r: referrer-host, s: utm_source? }` is sent by the site-wide visit beacon. The page key comes from `pageKey()`:
- Fixed pages (home, /app/, Date Duet, vibe quiz, legal pages…).
- **New:** every path in `firebase/functions/src/lib/sitePages.ts`. That file is generated from `apps/web/content` plus the hand-built tools by `node apps/web/scripts/site-pages.mjs`. A web test fails if it falls out of date.
- Anything else counts as `other`.

Keys use the path without the outer slashes, with "/" turned into "-" (`/compare/tinder/` → `compare-tinder`).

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
| /c/<slug>/ (page key `campaign`) | campaign_cta_clicked, campaign_app_opened | the tool button / any app link on a campaign page |

Storage: `metricsDays/{day}_{shard}.tools.{page}.{event}` (new), and the existing `dateDuet.{event}`. `getMetrics` returns 7-day totals as `tools` and `dateDuet`.

## Never collect

Message contents, photos, exact location, quiz answers or results, bio text, names, emails, phone numbers, URL fragments, passwords or tokens. Adding an event means editing `TOOL_EVENTS` in `firebase/functions/src/lib/metrics.ts` and this table, and deploying functions.
