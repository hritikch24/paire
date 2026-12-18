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

