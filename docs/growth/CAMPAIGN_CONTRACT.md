# Campaign contract: links marketing may use

## Link format

`https://www.paire.in/<page>/?utm_source=<tag>`

- `utm_source` must be 1–30 characters of `a-z A-Z 0-9 _ -`. Anything else is dropped and the visit counts under its referrer. It shows on Metrics as "Link tag: <tag>".
- Use one tag per channel and account, e.g. `x_paire`, `threads_paire`, `ig_paire`, `bsky_paire`, `peerlist_paire`, `fb_group_delhi`. Don't put personal data, names or campaign secrets in a tag.
- `utm_medium` and `utm_campaign` are allowed but not counted. Only `utm_source` is.
- One tag per post tells you which post worked, for example `x_ny_how`, `bsky_ny_safe`, `th_ny_tip`, `pl_ny_ship`, `fb_ny_events`, `ig_ny_how`. Keep it to 30 characters.
- `/stranger-meet/` keeps the visitor's own `utm_source` on its button into the app (anything else is tagged `stranger-meet`), so the tag follows the visitor from the post to the app.
- Links into the app (`/app/?utm_source=...`) are counted on the /app/ page.

## Landing pages that exist (18 Dec 2026; /stranger-meet/ added 22 Dec)

| Page | Use for | Status |
|---|---|---|
| / | General | LIVE |
| /date-duet/ | First-date planning, couples-to-be, give-first posts | LIVE |
| /vibe-quiz/ | Light, shareable posts | LIVE |
| /dating-bio/ | "Fix your bio" give-first posts | LIVE |
| /conversation-cards/ | "Questions to ask" posts, first-date nerves | LIVE |
| /date-ideas/ | "What to do on a first date in <city>" posts | LIVE |
| /vouch/ | Friends and wingmates; "my friend deserves someone great" posts | LIVE |
| /love-language-quiz/ | "How do you feel cared for?" posts; reflection only | LIVE |
| /texting-style-quiz/ | Texting habits, voice notes, "dry texter" talk; tips to keep a chat going | LIVE |
| /trust/, /safety/, /verification/ | Women-first and trust messaging | LIVE |
| /pricing/ | When someone asks about cost | LIVE |
| /dating/delhi/, /dating/gurugram/, /dating/noida/ | Delhi NCR local posts | LIVE |
| /indians-abroad/ (+ /uae/, /uk/, /usa/) | NRI posts (say plainly that Paire is India-first) | LIVE |
| /wedding/ | Wedding season (claims only from `docs/marketing/wedding-nods-facts.md`) | LIVE |
| /stranger-meet/ | New Year edition: pick plans and a city, introduced if another adult there picked one too. Open 20 Dec to 2 Jan IST; it says it is not an event and promises nothing | LIVE (22 Dec 2026) until 2 Jan 2027, then stop |
| /diwali-together/ | Do not use (ended) | INACTIVE |

## Campaign landing pages (/c/<slug>/)

A campaign page is one entry in `apps/web/content/campaigns.mjs`; there's no new code. Each page has:
- a headline and description;
- up to three points;
- one free tool as the main button;
- one approved product fact;
- an optional city;
- dates;
- a link tag;
- an optional approved image.

**How to add one:**
1. Copy an existing entry and change the fields. Every field is documented at the top of the file.
2. Run `node --test apps/web/test/*.test.mjs`. The tests reject:
   - unknown tools, features or cities;
   - bad dates;
   - copy over the length limits;
   - links or markup in the copy;
   - banned claims (user counts, guarantees, "verified profiles", testimonials, free chat, urgency tricks, hosted events).
3. Images, if any, go in `apps/web/site/c/images/` (1200×630, no real members, no stock photos implying members). Otherwise the tool's share image is used.
4. The owner deploys (push to `main`). Use `status: "draft"` to hold a page back. Preview drafts locally with `PAIRE_CAMPAIGN_DRAFTS=1 node apps/web/scripts/build.mjs`.

**How a campaign page behaves:**
- It is `noindex` and never in the sitemap, so near-identical campaign pages don't compete with the real pages in search.
- Before `start` it says the campaign starts soon; after `end` it says it has ended. The free tool always works.
- Page views carry the campaign's link tag even without `?utm_source=`. Button clicks count as `campaign_cta_clicked` / `campaign_app_opened`. Results show on Metrics under "Campaign pages" and in sources as "Link tag: c_…".

**Live campaigns (18 Dec):**
- `/c/fix-your-bio/` (tag `c_fix_your_bio`).
- `/c/winter-first-dates-delhi/` (tag `c_winter_delhi`, 20 Dec – 2 Jan).

## Rules

- Every post follows `PRODUCT_FACTS.md`: it discloses 18+, our own app, paid to send and meet in public, and makes no claim from the "Never claim" list.
- Don't link a page marked "after deploy only" until `STATE.md` says it is live.
- Marketing has no production database access and needs none. Results come from the owner's Metrics page: sources, pages and tool funnels.
