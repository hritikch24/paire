# Campaign contract: links marketing may use

## Link format

`https://www.paire.in/<page>/?utm_source=<tag>`

- `utm_source` must be 1–30 characters of `a-z A-Z 0-9 _ -`. Anything else is dropped and the visit counts under its referrer. It shows on Metrics as "Link tag: <tag>".
- Use one tag per channel and account, e.g. `x_paire`, `threads_paire`, `ig_paire`, `bsky_paire`, `peerlist_paire`, `fb_group_delhi`. Don't put personal data, names or campaign secrets in a tag.
- `utm_medium` and `utm_campaign` are allowed but not counted. Only `utm_source` is.
- Links into the app (`/app/?utm_source=...`) are counted on the /app/ page.

## Landing pages that exist (18 Dec 2026)

| Page | Use for | Status |
|---|---|---|
| / | General | LIVE |
| /date-duet/ | First-date planning, couples-to-be, give-first posts | LIVE |
| /vibe-quiz/ | Light, shareable posts | LIVE |
| /dating-bio/ | "Fix your bio" give-first posts | LIVE |
| /conversation-cards/ | "Questions to ask" posts, first-date nerves | LIVE after batch 2 deploy |
| /date-ideas/ | "What to do on a first date in <city>" posts | LIVE after batch 2 deploy |
| /trust/, /safety/, /verification/ | Women-first and trust messaging | LIVE |
| /pricing/ | When someone asks about cost | LIVE |
| /dating/delhi/, /dating/gurugram/, /dating/noida/ | Delhi NCR local posts | LIVE |
| /indians-abroad/ (+ /uae/, /uk/, /usa/) | NRI posts (say plainly that Paire is India-first) | LIVE |
| /wedding/ | Wedding season (claims only from `docs/marketing/wedding-nods-facts.md`) | LIVE |
| /diwali-together/ | Do not use (ended) | INACTIVE |

## Rules

- Every post follows `PRODUCT_FACTS.md`: it discloses 18+, our own app, paid to send and meet in public, and makes no claim from the "Never claim" list.
- Don't link a page marked "after deploy only" until `STATE.md` says it is live.
- Marketing has no production database access and needs none. Results come from the owner's Metrics page: sources, pages and tool funnels.
