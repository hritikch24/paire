/**
 * Paire Weekend: opt in for this weekend with up to three broad activities and a city.
 * Paire introduces two people who picked a shared activity; it organises nothing, and no
 * times or places are asked for. Keep the ids in step with firebase/functions/src/lib/weekend.ts.
 */
export const WEEKEND_PICKS = ["chai", "walk", "food", "museum", "movie", "music", "games", "sports"] as const;
export type WeekendPick = (typeof WEEKEND_PICKS)[number];
export const MAX_WEEKEND_PICKS = 3;

export const WEEKEND_LABELS: Record<WeekendPick, string> = {
  chai: "Chai or coffee",
  walk: "A walk",
  food: "Street food",
  museum: "Museum or gallery",
  movie: "A film",
  music: "Live music",
  games: "Board games or bowling",
  sports: "Sport or a run"
};
export const WEEKEND_EMOJI: Record<WeekendPick, string> = {
  chai: "☕", walk: "🚶", food: "🍜", museum: "🖼️", movie: "🎬", music: "🎶", games: "🎳", sports: "🏸"
};

export const WEEKEND_NOTE =
  "Free and optional, for adults 18+. Paire doesn't organise or host anything and never asks for times or places. You're only introduced to someone in your city who picked the same thing, and you both choose whether to connect. They see the city and the activities you share, nothing else. Meet somewhere public and tell a friend where you're going.";

const DAY = 86_400_000;
const IST = 5.5 * 3_600_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Sat 19 – Sun 20 Dec": the weekend a plan made at `now` is for (weeks start Monday, India time). */
export function weekendLabel(now = Date.now()): string {
  const local = now + IST;
  const monday = Math.floor(local / DAY) * DAY - ((new Date(local).getUTCDay() + 6) % 7) * DAY;
  const sat = new Date(monday + 5 * DAY), sun = new Date(monday + 6 * DAY);
  const satMonth = MONTHS[sat.getUTCMonth()], sunMonth = MONTHS[sun.getUTCMonth()];
  return `Sat ${sat.getUTCDate()}${satMonth === sunMonth ? "" : " " + satMonth} – Sun ${sun.getUTCDate()} ${sunMonth}`;
}

/** Labels for known activity ids, in order; unknown ids are dropped. */
export function weekendLabels(picks: readonly string[] | undefined): string[] {
  return (picks ?? []).filter((pick): pick is WeekendPick => (WEEKEND_PICKS as readonly string[]).includes(pick)).map((pick) => WEEKEND_LABELS[pick]);
}

export function togglePick(current: WeekendPick[], pick: WeekendPick): { picks: WeekendPick[]; full: boolean } {
  if (current.includes(pick)) return { picks: current.filter((p) => p !== pick), full: false };
  if (current.length >= MAX_WEEKEND_PICKS) return { picks: current, full: true };
  return { picks: [...current, pick], full: false };
}
