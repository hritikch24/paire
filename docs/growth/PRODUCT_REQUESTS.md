# Product requests needing an owner decision

| # | Request | Why | Risk if left | Proposed change |
|---|---|---|---|---|
| 1 | **Protect owner Metrics** | `getMetrics` accepts the fixed key "admin". Anyone who reads the dashboard page source can call it and get first names, genders and cities of recent sign-ups and logins, plus revenue totals. | Members' personal data is exposed; competitors can see revenue. | Require Firebase sign-in with the owner's Google account (an allowlist of UIDs in an env var). Drop first names from the response, or show initials. Needs a functions deploy and a dashboard update. Not done: the code comment says this was the owner's choice. |
| 2 | **Review the hourly outreach automation** | `~/Projects/paire-outreach` uses the owner's own test accounts to like every eligible Paire member and send "Hi" to each match. | PROMPT 1 forbids fake likes and automated conversations. Real members may take the likes and "Hi" as genuine interest from a person. | Pause the cron, or have the accounts say plainly that they are the Paire team. I'm holding the agent's runs from the 18 Dec evening run until you decide; the script, cron and ledgers are untouched. |
| 3 | City readiness view on Metrics | Decide where to focus | — | Aggregates by self-declared city, minimum 20 per city, no names |
| 4 | ~~Deploy `labs-dec-2026`~~ | Approved by the owner 18 Dec; deployed in batches (see `STATE.md`) | — | Done |
| 5 | ~~Update /features/ Diwali line~~ | Done in batch 2 | — | Done |
| 6 | Search Console access for the agent, or weekly exports | Measure the tool pages | — | Read-only |

## 6. First like, first note and checkout started (built 18 Dec, batch 8)

- **Why:** the growth funnel on Metrics couldn't show these steps.
- **Built:** worked out by `getMetrics` from records that already exist, so the like, payment and checkout code is unchanged (no new writes, nothing added to the Razorpay → KraftAI → paire.in flow).
  - Liked / wrote a note: for each member who joined in the last 30 days (up to 600), two count queries on their own sent likes. A note's text is never read; the query only asks whether one exists.
  - Checkout: members with an order created in the last 30 days in `razorpayOrders`, `upiUnlockOrders`, `ccavenueOrders` or `chatUnlockOrders` (only `uid`, `createdAt`, `mode`, `status` are read). Paid uses the revenue report's rule. Test-mode orders, staff, test and outreach accounts are left out.
- **Cost:** at most about two count reads per new member each time the growth block refreshes (cached 15 minutes), plus one read per order document.
- **Limit:** "first" means "has ever", not the date of the first one; this is enough for a 30-day funnel.

## 7. Let people reply to a paid first message (open; owner decision)

- **Why:** the north star is 0. All 11 active member-to-member chats are one-way (Metrics, 18 Dec).
- **Proposal:** experiment E3 in `EXPERIMENTS.md`, behind a flag that stays off until approved. No price change.

## 8. Optional city step in onboarding (built 18 Dec as an optional field on the Basics step; PROMPT 1 §8.3)

- **Why:** 291 of 351 members active in 30 days have no city, so city pages, local campaigns and density can't use it.
- **Proposal:** one optional screen ("Which city are you in?", from the 11 city pages plus "Other"). It stores only the city name, never a location, and skipping it changes nothing.
- **Needs:** owner OK (onboarding change); emulator tests.

## 9. In-app friend matchmaking and Paire Weekend (both built 18 Dec: batches 11 and 10)

**Friend matchmaking (tool 5): built 18 Dec, batch 11.** A member can introduce two people they already know on Paire (two matches, or their Duo partner and a match).
- Both must say yes before a match exists. Each sees only the other's public profile card (the same both-way checks as Discover) and the introducer's first name.
- The introducer is never told the outcome. Anyone can turn introductions to them off.
- Limits: 3 attempts a day per member, a 30-day cooldown per pair, and 7-day expiry.
- Server-only collections `friendIntros` and `friendIntroPrefs`, so no rules change was needed.
- The web step (`/vouch/`) remains live.

**Paire Weekend (tool 6): built 18 Dec, batch 10.** Built as a third introduction mode rather than a profile field, which is more private and needed no rules change.
- A member picks up to three broad activities and a city for this weekend. Nothing is shown on the public profile.
- Paire introduces two eligible adults in that city with at least one shared activity. Each sees only the activities they share, and both must choose to connect.
- No times or places are collected, and Paire organises nothing. Plans end Monday 00:00 IST (server check plus Firestore TTL); leaving deletes the entry at once.
- Data sits in the server-only `weekendIntroMembers` collection, which rules already deny to clients.


## 10. Public-page gaps found by checking the live site with curl (22 Dec 2026, marketing; open, none blocks promotion)

Checked: titles, descriptions, canonicals, schema, sitemap, robots, llms.txt, /stranger-meet/, /date-duet/, /privacy/, link cards for X, Threads and Bluesky, and UTM handling. What already works: one canonical and one H1 per page, 308 redirects keep `?utm_source=`, every link-card crawler gets 200 and the same tags, 1200×630 cards under 400 KB, `/stranger-meet/` and `/date-duet/` cards stay inside the approved claims, the sitemap has no false `lastmod`, `/stranger-meet/` uses `WebPage` and not `Event` schema.

| # | Gap | Evidence | Proposed change |
|---|---|---|---|
| a | **Closing the Stranger Meet page needs a deploy after 2 Jan.** `closeStrangerMeet` strips the open copy, sitemap entry, llms.txt entry and homepage link only when the site is built on or after 3 Jan IST. `vercel.json` has no cron and no deploy hook is documented. Until then crawlers read "open until 2 January". People are safe: the page script already shows "ended". | `apps/web/scripts/seasonal.mjs`, `vercel.json` | Owner or CTO: trigger one Vercel redeploy on 3 Jan IST. |
| b | The static HTML of `/stranger-meet/` holds both states. The "The New Year edition has ended" hero is only hidden by CSS (`[data-when=closed]`), so crawlers and AI tools that read text without CSS see "open" and "ended" together. | `curl` of the page: 12 `data-when="open"` blocks and 1 `data-when="closed"` block | Wrap the ended hero in a marker pair and drop it from the build output while the window is open (mirror of `closeStrangerMeet`). |
| c | **Stale Diwali text.** The homepage FAQ and its FAQPage schema still answer "What is Diwali Together on Paire?" in the present tense ("running 24 October to 10 November 2026"). Static `apps/web/site/llms.txt` lines 19 and 31 still list it as "open until 10 November 2026". | live `/` and `/llms.txt` | Past tense or remove. A prepared fix is on branch `growth-22dec-web` (not deployed). |
| d | `/privacy/` does not mention Stranger Meet (city and plans kept until 2 Jan or until the member leaves or deletes the account) or deleting both accounts together. `/delete-account/` describes only the password flow. The Stranger Meet page does describe its own data. | live `/privacy/`, `/delete-account/` | One paragraph in each. Legal copy: owner approval. Marketing links delete-together posts to `/delete-account/` for what is kept, and to `/trust/`. |
| e | `/features/` still says Paire AI "can rank profiles by shared vibes if you turn on AI matching". `FEATURE_STATUS.md` lists AI matching rerank as INACTIVE and `PRODUCT_FACTS.md` forbids the claim. | live `/features/` | Align the page with the product, or confirm the claim. |
| f | The homepage card (meta and `og:description`) says "men get a real shot". That is outside what marketing may claim, so marketing does not link the homepage from X, Threads or Bluesky. The homepage has no `twitter:image` (X falls back to `og:image`, so cards still render). The FAQ question "Is Paire safe for women?" invites a safety claim; its answer is about controls. | live `/` | Reword the card; add `twitter:image`; rename the question "How does Paire put women in control?". |
| g | `/stranger-meet/` never says messaging is paid ("Sending messages in a chat follows Paire's usual rules"). Every marketing post has to say it. | live page, FAQ "Who can join?" | One plain line: sending messages needs your own Plus pass or Unlimited Chat. |
| h | `llms.txt` and `llms-full.txt` do not mention delete-both-together or the optional mobile number (the privacy page does cover the number). | live files | Add one line each, using the wording in `PRODUCT_FACTS.md`. |
| i | Minor: 29 of the 67 sitemap pages have meta descriptions over 160 characters (homepage 207), so snippets truncate; `/safety/` and `/contact/` titles are 18 to 19 characters; no `/.well-known/security.txt`. | crawl of the 67 sitemap URLs | Optional tidy-up. |
