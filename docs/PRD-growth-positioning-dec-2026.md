# PRD: growth positioning, December 2026

Owner order (17 Dec 2026): "show some international and other stuff which makes more impact ... grab attention, grab users, grab trust ... go deeper and harder", with Gleeden's niche positioning as the example. Branch `growth-dec-2026`. A separate agent is changing pricing in parallel, so this work does not touch prices, plans, payment code, the pricing page or Functions pricing files.

## 1. What the product can honestly support today

Checked in code, not assumed.

| Question | Finding | Source |
|---|---|---|
| Can people outside India join and match? | Yes. There is no country, phone-prefix or IP check. Sign-up is Google or email in any browser. | `firebase/functions/src`, `apps/muse-mobile/src` (no country logic) |
| Will someone abroad see people in India, and be seen by them? | Yes by default. Location is **off** by default; with no location on either side the distance limit does not apply (`lib/prefs.ts` only filters when both have a position). Someone who turns location on can choose Maximum distance = Anywhere. | `utils/profile.ts defaultSettings`, `lib/prefs.ts isCandidateForViewer` |
| Can we say there are members in Dubai, London or New Jersey? | **No.** We have no evidence and the registry forbids user counts. The pages say plainly that Paire launched in India and may show few or no people nearby abroad. | registry `never_claim` |
| Privacy controls that already exist (free) | Incognito (only people you liked see you), private photos until match, "Show me on Paire" off, notes-only likes, I'll message first, same intentions only, speaks my language, hide activity status, notification names/previews off by default, approximate location (about 1 km grid, whole-km distances, off by default), EXIF stripped by re-encoding, no contacts access, profiles never public on the web (share links need sign-in and follow discovery rules), no caste field. | `SettingsScreen.tsx`, `docs/safety.md`, `photoService.ts`, `sharedProfiles.ts` |
| Trust markers that are true | 18+ (birthday at sign-up, under-18s blocked, birthday not editable in app); confirmed email before likes/chat, disposable inboxes blocked; separate photo-check badge (not required for everyone, can expire); mutual likes only before chat; report on every profile and chat (reporting also blocks by default); block is permanent both ways; three separate reporters in 30 days can auto-hide an account pending review; notes screened before delivery; Paire AI warnings for money/OTP/link/abuse messages; paid arrangements banned. | `docs/safety.md`, `core.mjs verification/` |
| What we must not claim | ID or background checks, verified profiles for all, guaranteed safety, response times for reports, user counts, matches, "as seen in", testimonials, hosted events, check-in reminders on the web (native only). | registry, `docs/safety.md` |
| Profile fields we can extend without a rules or Functions change | `quickAnswers` (rules: list of at most 6; server passes any `questionId`/`answer` strings through and scores identical answers). `intentions`, `interests` would also pass, but they carry meaning ("same intentions only", "You both love ...") that new tags would corrupt. | `firestore.rules` `optList(d,'quickAnswers',6)`, `lib/discovery.ts`, `lib/insights.ts` |

## 2. Competitor attention hooks, and what Paire can borrow truthfully

| App | Hook | What it teaches | Paire's honest version |
|---|---|---|---|
| Gleeden | One niche (married people), told loudly; discretion as the product (pseudonyms, privacy); women-led messaging. Press reports 3M+ Indian users in 2024 and 4–5M by 2026 (company figures). | A sharply named audience plus "nobody will know" beats generic dating copy. | **Discretion for singles**: Indian singles fear family, neighbours and colleagues finding their profile. Paire already has the strongest free privacy set in its category. Say so on a Trust & privacy page. Not for affairs (see 6). |
| Bumble | Women make the first move. | One memorable rule. | Already present: "I'll message first", notes-only likes. Keep it in trust copy. |
| Hinge | Prompts and "designed to be deleted". | Profile answers drive conversation. | Rapid questions exist; add optional "where life's at" answers (below). |
| Aisle | "Date-to-marry app, imagined for Indians worldwide"; raised money to grow in NRI markets. | The NRI audience is real and wants marriage-minded dating with cultural fit. | **Indians abroad** pages, honest that Paire is India-first. |
| Dil Mil | South Asian dating in US/Canada/UK; reviewers note many matches are long distance. | Diaspora dating is often long distance by design. | Optional "Open to long distance?" answer; pages explain IST time windows and video-first dating. |
| TrulyMadly / Aisle | Verification badges as the trust headline. | Trust is a growth lever in India. | Only what is true: confirmed email required, photo-check badge separate, and what a badge does not mean. |

## 3. Chosen items (buildable now, highest impact)

### 3.1 Indians abroad (international positioning)
- Hub `/indians-abroad/` plus three country pages: `/indians-abroad/uae/`, `/indians-abroad/uk/`, `/indians-abroad/usa/` (largest diaspora markets with distinct, useful local content). Canada, Singapore and Australia get short honest sections on the hub, not thin pages.
- Each country page has content only it has: time difference to IST (with daylight-saving changes), video-date windows, Indian neighbourhoods and public first-date places, local emergency and fraud-reporting channels, local norms that affect dating, and travel-home patterns. No templated city swap.
- Positioning line: "Indian dating, wherever you live." The honest core: from abroad you see members across India by default, which suits marriage-minded NRIs, people moving back and people open to long distance. Nearby matches abroad are not promised.

### 3.2 Trust & privacy page and visible markers
- New `/trust/`: what we check, what we don't, what you control, how reports work, data practices, discretion controls, emergency numbers in India and abroad. Links to `/verification/` and `/safety/`.
- Footer links on every content page: "Trust & privacy" and "Indians abroad". Homepage comfort section links the trust page.
- Browser app Safety Center: local emergency numbers for members outside India (text only).

### 3.3 Discretion features (Gleeden spirit, for singles)
- Nothing new needs building: incognito, private photos, hide-from-discovery, notification previews off by default, approximate location, no contacts access, sign-in-only profiles and a browser app with nothing to install already exist. They were scattered; the trust page presents them as one "date privately" playbook by situation (relatives, colleagues, shared device).
- Not built: a disguised tab title, discreet billing names or a panic-hide button. These read as tools for hiding dating from a partner and belong to the owner decision in 6.

### 3.4 Optional "Where life's at" profile answers (attention + niche communities)
Three optional rapid questions in Edit profile, stored as `quickAnswers` (no rules, index or Functions change):
- **Where are you based?** In India · Abroad · Moving back to India · Moving abroad soon
- **Open to long distance?** Yes · For the right person · Nearby only
- **Married before?** Never married · Divorced · Widowed

Rules: self-described, never verified, never used as a filter; shown on the full profile; not used for playful note/chat starters (no "Divorced, really? Tell me more"); "In India" and every "Married before?" answer are not shown as a "why you'd click" reason. A shared-answer cap of 6 keeps saves inside the existing rule (the Christmas question makes 7 possible from 20 Dec to 2 Jan). An Edit profile hint tells members abroad how to see people in India.

### 3.5 Second chances guide
- `/guides/dating-after-divorce-india/`: practical guide for divorced and widowed adults in India (when to say it, talking about children, family pressure, privacy, scams that target people after a divorce), tied to the real controls: "Married before?", marriage-minded, same intentions only, incognito, private photos.

Six new indexable pages in total (about 11% of the 54 indexed), inside the SEO plan's limit for one release. All get canonical, sitemap, breadcrumbs, FAQ structured data matching visible text, internal links in and out, and llms.txt entries.

## 4. Copy rules for everything above
- 18+ only; sending messages needs Plus or Unlimited Chat (link to pricing, no numbers on new pages); meet in public places.
- No user counts, match claims, testimonials, press logos, "as seen in", safety guarantees, hosted events or invented verification. No Eptura. Wedding Nods not promoted (registry hold).
- Abroad pages say Paire launched in India, prices are in rupees, and nearby members abroad are not promised.

## 5. Measurement
- Search Console: impressions and clicks for the six URLs after 2 and 6 weeks; queries containing "NRI", "UK", "Dubai", "USA", "divorce", "private".
- `/metrics/` page counts for the six paths; app opens from those pages via the existing `/app/` link (Meta Pixel `Lead` fires on app-link clicks when the pixel is set).
- Product: share of profiles answering each new question, and the "Abroad"/"Moving back" counts (Firestore query, no new tracking).

## 6. Owner decisions (not built)

1. **Extramarital / "married but looking" category.** Not built or marketed. Risks:
   - **Brand trust:** Paire's whole trust pitch is to women and to singles' families; an affair category undercuts it and the "marriage-minded" audience.
   - **Payments:** Razorpay's own guidance lists dating as a high-risk category; peer gateways (Zoho Payments, Stripe) restrict sexually oriented dating. The current live key is shared with another merchant (KraftAI), so a policy breach could affect both businesses. A separate merchant approval for Paire is already outstanding.
   - **App stores:** Google Play and Apple review dating apps closely; an infidelity positioning invites rejection or age-rating changes when the paused Android app resumes.
   - **Legal and social:** adultery is no longer a crime in India (2018), but divorce, harassment and blackmail risks rise; moderation load and data-breach harm (Ashley Madison 2015) are severe.
   - **Terms:** Paire's Terms do not currently require members to be single. Decide whether to add "single or separated adults" wording.
   - Recommendation: do not enter. If the owner wants the attention without the risk, use the discretion-for-singles angle already shipped.
2. **International payments.** Prices are in rupees through the Indian checkout; whether overseas cards are accepted was not tested. Decide whether to enable and test international cards before promoting the abroad pages with paid ads.
3. **More country pages** (Canada, Australia, Singapore) only after the first three get impressions (SEO plan rule).
4. **Paid AI and life answers.** Paid AI is off by default. Before turning Claude openers on, exclude the "Married before?" answer from `describe()` in `firebase/functions/src/lib/suggestions.ts` (needs a Functions deploy).
5. **Second-chances community filter.** A real "show me people who were married before" filter needs a discovery index and Functions/rules change; not built.
6. **Marketing posts** for the new pages must follow the registry disclosures (18+, own app, paid to send, meet in public).
