# Experiments

None is running. Each needs owner approval before it is switched on. No experiment may change a price, plan, payment flow or billing.

## E1: messaging-access explainer (proposed, not built)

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
