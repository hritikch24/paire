/**
 * Paire Weekend: adults opt in, for one weekend at a time, to broad activities they'd
 * enjoy in a city they choose. No times, no places, and Paire organises nothing; it only
 * introduces two people who picked a shared activity, and both must choose to connect.
 * Weeks run Monday 00:00 to Sunday 24:00 India time, so a plan ends by itself.
 */
export const WEEKEND_PICKS = ["chai", "walk", "food", "museum", "movie", "music", "games", "sports"] as const;
export type WeekendPick = (typeof WEEKEND_PICKS)[number];
export const MAX_WEEKEND_PICKS = 3;

const DAY = 86_400_000;
const IST = 5.5 * 3_600_000;

/** Epoch ms of the Monday 00:00 IST that starts the week containing `now`. */
export function weekStart(now: number): number {
  const local = now + IST;
  const sinceMonday = (new Date(local).getUTCDay() + 6) % 7;
  return Math.floor(local / DAY) * DAY - sinceMonday * DAY - IST;
}

/** The weekend a plan made at `now` is for, named by its Saturday ("2026-12-19"). */
export function weekendKey(now: number): string {
  return new Date(weekStart(now) + IST + 5 * DAY).toISOString().slice(0, 10);
}

/** When a plan made at `now` ends: the next Monday 00:00 IST. */
export function weekendEnds(now: number): number {
  return weekStart(now) + 7 * DAY;
}

/** 1 to 3 known activities, without repeats, or null. */
export function cleanPicks(value: unknown): WeekendPick[] | null {
  if (!Array.isArray(value) || value.length > 10) return null;
  const picks = [...new Set(value.filter((pick): pick is WeekendPick => WEEKEND_PICKS.includes(pick as WeekendPick)))];
  return picks.length >= 1 && picks.length <= MAX_WEEKEND_PICKS && picks.length === value.length ? picks : null;
}

/** Activities both people picked. Only these are ever shown to the other person. */
export function sharedPicks(mine: unknown, theirs: unknown): WeekendPick[] {
  const a = cleanPicks(mine), b = cleanPicks(theirs);
  return a && b ? a.filter((pick) => b.includes(pick)) : [];
}
