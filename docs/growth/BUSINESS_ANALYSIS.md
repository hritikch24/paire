# Paire business, growth, SEO and city analysis (18 Dec 2026)

Each line is labelled: **Fact** (checked, with source), **Assumption** (reasoned, not measured), or **Proposal**. No production data was read this session, so there are no member, revenue or conversion numbers here. Those live on the owner's Metrics page.

## 1. Business model

- **Fact:** free to join and match. Messaging is paid per sender: a Plus pass from ₹59 for a day up to ₹3,699 lifetime, or Unlimited Chat for ₹79 once (live /pricing/, 18 Dec).
- **Fact:** payments run Razorpay → KraftAI hosted checkout → paire.in. The owner forbids changing this flow.
- **Fact:** running costs are held near zero. Paid AI is off (`MUSE_PAID_AI_ENABLED=false`), with built-in rule-based fallbacks (`docs/firebase-cost-controls.md`).
- **Assumption:** the main tension is that two matched people can only talk if both have paid. A match where only one person pays can stall. Quantify it from Metrics before changing anything (see `EXPERIMENTS.md` E1).

## 1a. First measurement of the north star (18 Dec 2026, live Metrics)

**Facts** (from `getMetrics` growth block, test, staff and outreach accounts left out):

| Measure | Value |
|---|---|
| Weekly members in two-way conversations (north star) | **0** |
| Member-to-member chats active in 7 days | 12 |
| …with messages | 11 |
| …where only one side has ever written | 11 |
| Matches between members | 11 in 7 days, 49 in 30 days |
| Median time from joining to first match | 14.2 h (36 members) |
| New members who sent any message (30 days) | 4 |
| Active members | DAU 7 · WAU 77 · MAU 351 |
| New accounts (30 days) | 373 |
| …started a profile | 302 (81%) |
| …finished it | 298 (98.7% of starters) |
| Back 1+ / 7+ / 30+ days after joining | 12.2% / 4% / 1.9% |
| Active members with no city set | 291 of 351 |
| Paying members (all time) | 88 |
| Refunded orders | 1 |
| Safety reports in 30 days | 1 |

**What it suggests (inference):**
- Members do match, quickly.
- Conversations almost never become two-way. Messaging needs Plus or Unlimited Chat on each sender's side, so most people who receive a first message can't answer it.
- Retention is very low, which fits that.

The biggest lever for the north star is letting the person who receives a message reply. This changes monetization, so it's a proposal for the owner (PRODUCT_REQUESTS #7, EXPERIMENTS E3), not something built.

**Second finding:** most active members have no city set (city is optional), so local density can't be measured or marketed. An optional city step in onboarding is proposed (PRODUCT_REQUESTS #8).

## 2. Growth problems, in order

1. **Liquidity in one region (assumption).** A dating app needs enough active people near each other. The registry targets Delhi NCR, and the site also has 11 city pages and an Indians-abroad hub. Spreading effort thin delays density anywhere.
   - **Proposal:** keep paid and organic effort on Delhi NCR (Delhi, Gurugram, Noida pages) until Metrics shows steady weekly activity there; use other city pages for search only.
2. **Measurement blind spot (fact, fixed on this branch).** 50 content pages were counted as "other", so nobody could tell which guides or cities brought visitors. After deploy, the dashboard shows the top 25 pages by name.
3. **Top-of-funnel tools (fact).** Date Duet and the vibe quiz bring people in without sign-up. The bio checker adds a third tool aimed at a search intent people actually have ("dating bio examples").
4. **Trust (fact).** The free privacy controls are strong and real. Marketing should lead with them, inside the limits in `PRODUCT_FACTS.md`.
5. **Retention and two-way chat (fact, measured 18 Dec).** Only 12.2% are active again 1+ day after joining and 4% after 7+ days. No member-to-member chat this week became two-way (§1a). This is now the top problem.

## 3. SEO

**Facts (18 Dec):**
- The sitemap lists 60 URLs (61 with /dating-bio/), plus robots.txt and llms.txt.
- Pages return in 0.24–0.68 s.
- Canonicals and JSON-LD are present on the static tools.
- A guide at /guides/dating-profile-bio-examples/ already exists.

**Done on this branch:**
- /dating-bio/ has its own title and description, FAQ structured data and a breadcrumb.
- It's linked from the homepage Lab teaser and from the bio and first-message guides' "Keep reading", and is listed in sitemap.xml, urls.txt and llms.txt.

**Proposals (no volumes measured; the owner's Search Console is needed):**
- Track impressions and clicks for "dating bio", "bio for dating app", "Hinglish bio", "first message dating app" in Search Console for 4 weeks after deploy.
- Add a dedicated share image for /vibe-quiz/ and /dating-bio/ (they use the generic og-image).
- Update /features/: it still lists Diwali Together (ended 10 Nov) as a seasonal edition.
- Don't build thin city × topic pages (e.g. "dating bio Delhi"). The registry and the positioning PRD already reject templated city swaps.

## 4. City and local-marketplace analysis

- **Fact:** there are city pages for Delhi, Gurugram, Noida, Mumbai, Bengaluru, Pune, Hyderabad, Chennai, Kolkata, Ahmedabad and Jaipur, and a Metro shortcut in Discover (`docs/discovery-introductions-release.md`).
- **Fact:** the marketing registry targets `IN-Delhi-NCR`.
- **Fact:** location is off by default and exact location is never shown, so member-by-city counts come only from optional profile fields (assumption: incomplete).
- **Proposal:** a "city readiness" view on Metrics. Weekly active members and new sign-ups by self-declared city, shown only when a city has at least 20 members (so no small group is identifiable), and no names. Needs owner approval and a functions deploy (PRODUCT_REQUESTS #3).
- **Proposal, local marketplace (date venues, offers):** park it. Paire has no venue partners, and the registry forbids claiming hosted events. Revisit when one city shows steady density. Date Duet already suggests public, generic venue types without naming businesses.

## 5. Revenue, without touching prices

- **Fact:** pricing and billing changes need explicit owner approval. The ₹3,999/₹5,999 branch was stopped by the owner on 17 Dec and is left untouched.
- **Proposal:** E1 in `EXPERIMENTS.md`, a feature-flagged explainer shown when someone without access tries to reply. It's built off, changes no price or plan, and needs approval to switch on.
- **Proposal:** the free tools end with an honest app call to action ("Each sender needs Plus or Unlimited Chat to send messages"). Measure clicks with the new `*_app_opened` events.

## 6. Sources

Competitor sources are in `COMPETITOR_ANALYSIS.md`. Product facts come from the live site (www.paire.in/pricing/, /features/) and the repository docs named inline.
