# Experiments

None is running. Each needs owner approval before it is switched on. No experiment may change a price, plan, payment flow or billing.

## E1: messaging-access explainer (already in the app; nothing to build)

> **18 Dec finding:** the chat screen already shows `ChatAccessCard` to members who can't send. It explains that sending needs Plus or Unlimited Chat and links to the existing checkout, and there's a heads-up line before the cutoff. The proposal below is kept for reference only.


- **Problem (assumption):** in a match, each sender needs their own access to message. Someone without access may not understand why they can't reply, and the match goes quiet.
- **Change:** when a member without access opens a chat with a mutual match, show one plain card: "To send messages on Paire, each person needs Plus or Unlimited Chat (from ₹79 once). Reading, blocking and reporting are free." Links: /pricing/ and the existing checkout. Same prices, same flow (Razorpay → KraftAI → paire.in).
- **Flag:** a browser-only constant read from the existing remote config pattern if one exists; otherwise a build-time `PAIRE_E1_EXPLAINER` env var, off by default. **Assumption:** check `apps/muse-mobile/src` for an existing flag mechanism before building.
- **Split:** by a hash of the member's uid, 50/50, computed in the browser. No new stored field.
- **Measure (counts only):** card shown, pricing opened, Unlimited Chat or Plus purchased within 24 h (from existing purchase records, aggregated on Metrics).
- **Guardrails:**
  - Show at most once per match.
  - No countdowns, fake scarcity or guilt wording.
  - Don't show it to someone who has blocked or reported the match.
  - Stop if reports or blocks rise.
- **Decision rule:** keep it only if purchases rise and blocks and unmatches don't.

## E2: free-tool call-to-action wording (can run with no code change)

- Compare app clicks from /dating-bio/ ("Find your Paire") and /vibe-quiz/ ("Find your … on Paire") using the new `*_app_opened` counts against tool completions over 4 weeks.
- Observation only. Change wording only after reading the counts.

## E3: let the person written to reply (owner decision; changes monetization)

**Option A, no code (recommended first).** The send gate already has a tested switch: `runtime/trust.womenSendFree` (see `docs/presence-and-paid-chat.md`, "Women reply free and gifts"). It has been off since 26 Oct. With it on, women can send without Plus. Turning it on is the owner's call: it's a runtime and monetization switch, and agents must not flip it.
- **Measure:** the north star and "one-way chats" on Metrics, the week before vs. the week after.
- **Guardrails:** the ones below.
- **Rollback:** switch off.

**Option B, new code behind a flag** (only if A isn't wanted):

- **Problem:** on 18 Dec, 11 of 11 active member-to-member chats were one-way, and the north star was 0.
- **Hypothesis:** if a member who receives a message from a paying member can reply in that one chat without paying, two-way conversations rise. Paying members get answers, which makes Plus worth more. Revenue per payer holds or rises.
- **Variant:** behind a server flag (off by default), the receiving side may send replies in that match only, for 7 days after the first paid message.
- **No price change:** prices, plans and the Razorpay → KraftAI → paire.in flow stay exactly as they are.
- **Primary metric:** weekly members in two-way conversations.
- **Guardrails:**
  - new Plus and Unlimited Chat purchases (7 and 28 days);
  - refunds;
  - safety reports per 100 conversations;
  - blocks.
- **Sample:** all eligible matches for 2 weeks, compared with the 2 weeks before (too few members for a split test with power). Rates are shown only above 20 people.
- **Stop:** purchases drop more than 30% week on week, or reports per 100 conversations double.
- **Rollback:** turn the flag off. Replies already sent stay; new free replies stop.
- **Needs:** the owner's approval; `docs/presence-and-paid-chat.md` and `firestore.rules` `maySend()` reviewed first; emulator tests.

