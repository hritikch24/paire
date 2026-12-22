# Growth changelog

Newest first. Production deploys are also logged in `docs/web-changes.md`.

## 2026-12-22 · growth: Stranger Meet cleared for marketing (docs only)

- `marketing-manifest.json`: `/stranger-meet/` changed from `do_not_use` to `live`, with the claims it may carry, its window (20 Dec to 2 Jan 2027 IST) and the line that messaging must still be disclosed as paid. Added `features_live_22dec` (delete together, optional mobile number), `allowed_stats` and UTM tag guidance. New `never_claim` entries.
- `PRODUCT_FACTS.md`, `CAMPAIGN_CONTRACT.md`, `MARKETING_HANDOFF.md`, `FEATURE_STATUS.md`: the same facts in prose. No code, page or app copy changed.
- `PRODUCT_REQUESTS.md` #10: gaps found when checking the live site with curl (public pages that do not yet mention the 22 Dec release, stale Diwali text, and others).

## 2026-12-18 · batch 11: friend introductions

- Matches has a new **Friend introductions** row. Members can pick two people they already know on Paire (two matches, or their Duo partner and a match) and introduce them: "Priya thinks you two would get on".
- Each person sees the other's public profile and the introducer's first name, then says "I'd like to connect" or "No thanks". A match is made only when both say yes. Nobody learns the other's answer early, and the introducer is never told the outcome.
- Safeguards: the server checks the introducer knows both people and applies the same both-way checks as Vibe match (visibility, incognito, notes-only, age and gender preferences, blocks, no existing match or swipe). Each member can make 3 attempts a day, and a pair can't be re-introduced for 30 days. Introductions expire after 7 days, and anyone can switch off introductions to themselves.
- A push notification ("A friend introduced you", or a generic line when previews are off) opens the screen.
- Server-only storage, so no security-rules change (PRODUCT_REQUESTS #9). Account deletion clears a member's introductions and setting.
- Tests: unit tests (functions and app) and three emulator tests covering strangers, both-yes, a "no", opt-out, the daily limit, Duo partners, blocks and account deletion. Also checked in a browser against local emulators with three test accounts: introduce, receive, accept, match, opt out.

## 2026-12-18 · batch 10: Paire Weekend

- New Discover shortcut **Weekend** (`/app/?explore=weekend`, also on the welcome screen). Pick up to three things you'd enjoy this weekend and your city, then join.
- Paire introduces two eligible adults in the same city who picked at least one of the same activities. The introduction says "This weekend, you're both up for · A walk" and shows only the shared activities. Both choose whether to connect, the same as Vibe match and Metro.
- Members can change their plans or leave at any time. Plans end at Monday 00:00 India time.
- Paire organises and hosts nothing, and asks for no times or places. The screen says so and asks people to meet somewhere public and tell a friend.
- Built as a third mode of the existing introductions function, with server-only storage, so no security-rules change was needed (PRODUCT_REQUESTS #9).
- Tests: weekend date and pick rules (functions and app), plus an emulator test covering join, re-join, the stored fields, no match without a shared activity, the shared-only introduction, both continuing to a match, and leave. Also checked in a browser against local emulators with two test accounts.

## 2026-12-18 · batch 9: two reflection quizzes (Paire Lab 06 and 07)

- `/love-language-quiz/`: eight everyday questions on how you like to feel cared for (kind words, time together, helping hands, thoughtful gifts, closeness). Shows your mix, a line for your profile and a question to ask a match.
- `/texting-style-quiz/`: eight questions on how you chat when getting to know someone (voice notes, quick replies, paragraphs, memes, let's-just-meet), with a tip to keep a new chat going. Aimed at the one-way chat problem from batch 4.
- One shared engine in `apps/web/site/lab/` (`quiz-core.mjs` scoring, `quiz.mjs` page runner, DOM only). Every question has one option per result, ties go to the latest answers, and the mix always adds up to 100 and leads with the result.
- Answers never leave the browser. A shared link carries only the result key (`?r=voice&utm_source=quiz_share`), and a friend's link shows their result without a mix.
- Labelled as reflection, not a scientific test. The love-language page credits Gary Chapman's book and says it isn't the official assessment and isn't connected with the author or publisher.
- Also: share images, sitemap, llms.txt, homepage Lab line, cross-links from the other Lab pages, Metrics cards, and campaign tool options.

## 2026-12-18 · batch 8: like, note and checkout steps on Metrics

- Metrics now shows "New members, step by step (last 30 days)": account → started profile → finished profile → sent a like → sent a note with a like → got a match → sent a message → had a two-way chat.
- "Checkouts, all members (last 30 days)": members who opened a checkout and how many paid.
- Worked out from records Paire already keeps; the like, payment and checkout code is unchanged. Note text is never read. See PRODUCT_REQUESTS #6.

## 2026-12-18 · batch 7: Vouch for a friend (Paire Lab 05)

- `/vouch/`: pick how you know a friend and up to three qualities, then add one optional sentence. The page writes a line the friend can put on their own dating profile ("My college friend says I'm…"). You send it to them; they decide.
- Built in the browser. Nothing is stored or posted, and no profile is made for anyone. Contact details in the sentence are refused, using the bio checker's check.
- Share link `/vouch/?utm_source=vouch_share`.
- Events: `vouch_created`, `vouch_copied`, `vouch_shared`, `vouch_app_opened`.
- Also: share image, sitemap, llms.txt, homepage Lab line, dashboard cards, and a campaign tool option.
- This is the consent-based first step of "friend-powered matchmaking" (PROMPT 1 tool 5). The in-app version would extend Duos; see PRODUCT_REQUESTS #9.

## 2026-12-18 · batch 6: Date Duet attribution and next steps

- Shared Duet links now carry `?utm_source=duet_invite` (your side) or `duet_result` (the compared blueprint). Visits from shared Duets show on Metrics as "Link tag: duet_invite" and "Link tag: duet_result". The choices stay in the `#d=` fragment, which is never sent.
- The compared result links to `/date-ideas/` and to `/conversation-cards/?deck=first-dates`, so the free tools lead into each other.

## 2026-12-18 · batch 5: optional city in onboarding

- Onboarding's Basics step adds an optional "City (optional)" field. It's the same `city` profile field members could already set in Edit Profile.
- Helper text: "Shown on your profile. Just the city name, never your exact location. You can skip this."
- The value is cleaned to single spaces and at most 60 characters, the rules' limit. Leaving it empty changes nothing.
- **Why:** 291 of 351 members active in 30 days had no city (Metrics, 18 Dec), so city density and local campaigns had nothing to work with.

## 2026-12-18 · batch 4: north star and growth funnel on Metrics

- New sections on Metrics:
  - north star (weekly members in two-way conversations);
  - DAU/WAU/MAU;
  - 30-day sign-up → profile funnel;
  - member-to-member matches;
  - median time to first match and to a two-way chat;
  - D1/D7/D30 retention;
  - members by city;
  - paying members and refunds;
  - safety report counts.
- Counts and timestamps only: no message text is read. Every rate, median and city needs at least 20 people, and test, staff and outreach accounts are left out. See `ANALYTICS_EVENTS.md`.

## 2026-12-18 · batch 3: campaign landing infrastructure

- Campaign pages at `/c/<slug>/` built from `apps/web/content/campaigns.mjs`. Validation rejects unknown tools, features or cities, bad dates, links or markup in copy, and banned claims. Pages are noindex and kept out of the sitemap, with date-gated notices and the link tag added to page views. Events: `campaign_cta_clicked`, `campaign_app_opened`; one Metrics page key, `campaign`.
- First campaigns: `/c/fix-your-bio/` and `/c/winter-first-dates-delhi/` (20 Dec – 2 Jan).

## 2026-12-18 · batch 2 (deployed 18 Dec, main `19174cd`)

- **New: Paire Lab 03, conversation cards** (/conversation-cards/). Eight decks of eight original questions: interests, travel, food, first dates, values, goals, intentions, just for fun. Share links carry the deck and shuffle number only.
- **New: Paire Lab 04, first-date ideas** (/date-ideas/). 22 curated idea types filtered by budget, indoors or outdoors, time, little walking and quiet. A city weather or travel note links the city page. Ideas map to Date Duet where they match. No named venues, prices or partnerships.
- Share images (1200×630) for the bio checker, conversation cards, date ideas and vibe quiz. The Lab tool styles moved to `/labs.css`.
- /features/ no longer describes Diwali Together as current; it names the Christmas & New Year edition (20 Dec – 2 Jan).
- Metrics: step counts and dashboard cards for both new tools.

## 2026-12-18 · batch 1 (deployed 18 Dec: functions trackVisit and getMetrics, then main `5e6e714` on Vercel)

- **New: Paire Lab 02, dating bio checker at /dating-bio/.**
  - Six deterministic writing checks: length, a specific detail or common phrase, positive tone, intention, an opening for a reply, readability.
  - A contact and payment details safety warning.
  - 18 original example bios in English and Hinglish across 8 topics.
  - 10 profile prompts and first-message ideas.
  - Runs fully in the browser; the text is never sent.
  - Linked from the homepage Lab teaser and two guides; in the sitemap, urls.txt and llms.txt.
- **Measurement:** every content page now has its own count (generated `SITE_PAGES` list), and the dashboard shows the top 25 pages with real paths.
- **Measurement:** vibe quiz step counts (`quiz_started`, `quiz_completed`, `quiz_shared`, `quiz_app_opened`) and bio checker step counts. There's a new "Free tools, last 7 days" section on owner Metrics.
- **Docs:** docs/growth/ handoff set (audit, business, competitors, zero-cost architecture, backlog, feature status, facts, brand, events, campaign contract, experiments, requests, marketing handoff, manifest, state).
