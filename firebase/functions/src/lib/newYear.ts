/**
 * Stranger Meet: New Year edition (docs/PRD-stranger-meet-2026.md). A fourth opt-in introduction
 * mode beside vibes, metro and weekend. Adults pick up to three broad New Year plans and a city;
 * Paire introduces two eligible adults in that city who picked the same plan, and both must choose
 * to connect. Paire hosts, books and vets nothing, and asks for no times or places.
 *
 * The edition runs from 20 December 2026 to the end of 2 January 2027, India time (the same
 * window as the festive layer, apps/muse-mobile/src/data/festive.ts). A plan ends at the close
 * on its own: `until` carries it and a Firestore TTL on `expireAt` removes the document later.
 * Keep the ids and dates in step with apps/muse-mobile/src/data/strangerMeet.ts (a client test
 * reads this file).
 */
export const NEWYEAR_EDITION = "newyear-2026";
export const NEWYEAR_PICKS = ["countdown", "dinner", "lights", "party"] as const;
export type NewYearPick = (typeof NEWYEAR_PICKS)[number];
export const MAX_NEWYEAR_PICKS = 3;

/** First moment members may join: 20 Dec 2026, 00:00 India time. */
export const NEWYEAR_OPENS_AT = Date.parse("2026-12-20T00:00:00+05:30");
/** Everything ends here: 3 Jan 2027, 00:00 India time, i.e. the close of Saturday 2 Jan. */
export const NEWYEAR_CLOSES_AT = Date.parse("2027-01-03T00:00:00+05:30");

/** Whether new plans may be made at `now`. Existing plans also stop at the close, whatever the TTL does. */
export const newYearOpen = (now: number): boolean => now >= NEWYEAR_OPENS_AT && now < NEWYEAR_CLOSES_AT;

/** 1 to 3 known plans, without repeats, or null. */
export function cleanNewYearPicks(value: unknown): NewYearPick[] | null {
  if (!Array.isArray(value) || value.length > 10) return null;
  const picks = [...new Set(value.filter((pick): pick is NewYearPick => NEWYEAR_PICKS.includes(pick as NewYearPick)))];
  return picks.length >= 1 && picks.length <= MAX_NEWYEAR_PICKS && picks.length === value.length ? picks : null;
}

/** Plans both people picked. Only these are ever shown to the other person. */
export function sharedNewYearPicks(mine: unknown, theirs: unknown): NewYearPick[] {
  const a = cleanNewYearPicks(mine), b = cleanNewYearPicks(theirs);
  return a && b ? a.filter((pick) => b.includes(pick)) : [];
}
