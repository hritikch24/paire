# Prioritised backlog (18 Dec 2026)

**Effort:**
- S: under half a day.
- M: 1–2 days.
- L: a week or more.

**Status:**
- DONE: on branch `labs-dec-2026`, not deployed.
- READY: specified, can start.
- NEEDS OWNER: blocked on a decision.

| # | Item | Why | Effort | Status |
|---|---|---|---|---|
| P0-1 | Count every real site page by name; top 25 on the dashboard | 50 pages were "other" | S | DONE (needs functions deploy) |
| P0-2 | Vibe quiz step counts | Quiz traffic had no funnel | S | DONE |
| P0-3 | Free tools section on owner Metrics | See tool funnels in one place | S | DONE |
| P0-4 | Protect owner Metrics: require the owner's signed-in Google account in `getMetrics` and stop sending first names | Anyone with the URL key "admin" can read sign-up first names, genders, cities and revenue | S | NEEDS OWNER (PRODUCT_REQUESTS #1) |
| P0-5 | Review the hourly outreach automation (owner test accounts liking every member and sending "Hi") against the no-fake-likes rule | Conflicts with PROMPT 1 guardrails; members may read it as a real person's interest | S | NEEDS OWNER (PRODUCT_REQUESTS #2) |
| P1-1 | Paire Lab 02: dating bio checker at /dating-bio/ | Search intent with no India-focused free tool | M | DONE |
| P1-2 | First-message ideas (inside the bio checker for now) | Openers help activation | S | DONE (v1 in /dating-bio/) |
| P1-3 | Conversation Cards: a static deck of question cards for matched pairs, shareable by link with no data | Keeps chats going without AI | M | READY |
| P1-4 | Date Ideas by city: an extension of Date Duet's generic venue types with city-specific public places, written by hand | Uses the city pages; no venue partners needed | M | READY |
| P1-5 | Friend matchmaking ("set up a friend"): a share card describing a friend in their own words (friend's consent, no profile data) | Referral without incentives | M | READY |
| P1-6 | Paire Weekend: a weekly, rotating static prompt ("this weekend: a bookshop browse") on the homepage and app | Gives a reason to return; no events hosted | S | READY |
| P1-7 | Dedicated share images for /vibe-quiz/ and /dating-bio/ | Better WhatsApp previews | S | READY |
| P1-8 | Fix the /features/ Diwali line (season ended) | Stale claim | S | READY |
| P2-1 | City readiness on Metrics (aggregates only, minimum 20 per city) | Decide where to focus | M | NEEDS OWNER |
| P2-2 | E1 messaging-access explainer behind a flag (see EXPERIMENTS.md) | Paid-to-send friction | M | NEEDS OWNER |
| P2-3 | Search Console review of the tool pages 4 weeks after deploy | Real search data | S | NEEDS OWNER (access) |
| P2-4 | Onboarding: re-run the sign-up flow on emulators and list drop-off points from the existing funnel screen | Activation | M | READY (emulators only) |

Not on the backlog, by rule: fake profiles, fake likes or matches, automated romantic messages, testimonials, discriminatory ranking, price changes without approval.
