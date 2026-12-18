# Growth changelog

Newest first. Production deploys are also logged in `docs/web-changes.md`.

## 2026-12-18 · branch `labs-dec-2026` (not deployed)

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
