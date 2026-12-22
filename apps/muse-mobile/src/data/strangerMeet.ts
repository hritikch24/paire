import { FESTIVE_SEASON, festiveOpen } from "./festive";

/**
 * Stranger Meet: New Year edition (docs/PRD-stranger-meet-2026.md). Adults pick up to three broad
 * New Year plans and a city; Paire introduces two eligible adults in that city who picked the same
 * plan, and each chooses whether to connect. Paire hosts, books and vets nothing and asks for no
 * times or places. Keep the ids and dates in step with firebase/functions/src/lib/newYear.ts
 * (a client test reads that file). The window is the festive season: 20 Dec 2026 to 2 Jan 2027, India time.
 */
export const STRANGER_MEET = {
  id: "newyear-2026",
  mode: "newyear",
  opensOn: FESTIVE_SEASON.opensOn,
  lastDay: FESTIVE_SEASON.lastDay,
  /** Part of the public landing page and the in-app share. UTM-tagged links go through withCampaign(). */
  pagePath: "/stranger-meet/",
  appQuery: "explore=newyear"
} as const;

export const NEWYEAR_PICKS = ["countdown", "dinner", "lights", "party"] as const;
export type NewYearPick = (typeof NEWYEAR_PICKS)[number];
export const MAX_NEWYEAR_PICKS = 3;

export const NEWYEAR_PLANS: Record<NewYearPick, { label: string; emoji: string; blurb: string }> = {
  countdown: { label: "Midnight countdown", emoji: "🎆", blurb: "Ring it in at a public spot with other people around." },
  dinner: { label: "Dinner or chai", emoji: "🍽️", blurb: "A meal or a chai somewhere public, before or after midnight." },
  lights: { label: "Lights walk or market", emoji: "✨", blurb: "A stroll through lit-up streets or a night market." },
  party: { label: "Party or get-together", emoji: "🎉", blurb: "A New Year gathering you already know about." }
};

/** Shown once, in full, on every step: the same facts as the public page. */
export const STRANGER_MEET_NOTE =
  "Free and optional, for adults 18+. Paire doesn't host events, book tables or check venues, and nobody from Paire attends. We introduce two people in the same city who picked the same plan; you each choose whether to connect, and you decide whether to meet. They see your profile and only the plans you both picked, not your other choices.";

export const STRANGER_MEET_SAFETY = [
  "Meet in a public place with other people around.",
  "Tell a friend or family member where you're going and who with.",
  "Arrange your own way there and back, and leave whenever you want.",
  "Report anyone who makes you uncomfortable. You can report from their profile."
] as const;

/** Shown when "Party or get-together" is picked. */
export const PARTY_SAFETY_NOTE =
  "Paire doesn't check any party or host. If it's at a private home, meet first somewhere public instead, and take a friend.";

/** What Stranger Meet keeps while a plan is active. Matches the stored document (see the integration test). */
export const STRANGER_MEET_DATA_LINE =
  "We save your city and plans until 2 January so we can find someone who picked the same. They don't appear on your profile. Leave any time and they're deleted.";

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const istDate = (now: number) => new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
const DAY = 86_400_000;
const NEW_YEARS_EVE = "2026-12-31";

/** Open on the same days as the festive layer. */
export const strangerMeetOpen = (now = Date.now()): boolean => festiveOpen(now);

/** Whole days from India's today to New Year's Eve (negative once it has passed). */
export function daysToNewYearsEve(now = Date.now()): number {
  return Math.round((Date.parse(`${NEW_YEARS_EVE}T00:00:00Z`) - Date.parse(`${istDate(now)}T00:00:00Z`)) / DAY);
}

/** A true line about the calendar, never a claim about people. */
export function countdownLabel(now = Date.now()): string {
  const days = daysToNewYearsEve(now);
  if (days > 1) return `${days} days to New Year's Eve`;
  if (days === 1) return "New Year's Eve is tomorrow";
  if (days === 0) return "It's New Year's Eve";
  return "Happy New Year";
}

/** Labels for known plan ids, in order; unknown ids are dropped. */
export function newYearLabels(picks: readonly string[] | undefined): string[] {
  return (picks ?? []).filter((pick): pick is NewYearPick => (NEWYEAR_PICKS as readonly string[]).includes(pick)).map((pick) => NEWYEAR_PLANS[pick].label);
}

export function toggleNewYearPick(current: NewYearPick[], pick: NewYearPick): { picks: NewYearPick[]; full: boolean } {
  if (current.includes(pick)) return { picks: current.filter((p) => p !== pick), full: false };
  if (current.length >= MAX_NEWYEAR_PICKS) return { picks: current, full: true };
  return { picks: [...current, pick], full: false };
}

/** Plan ids the server returned that this app knows, in server order. */
export function knownNewYearPicks(picks: readonly string[] | undefined): NewYearPick[] {
  return (picks ?? []).filter((pick): pick is NewYearPick => (NEWYEAR_PICKS as readonly string[]).includes(pick));
}

export type MeetStep = 1 | 2 | 3;

/** Which step the member sees: 3 as soon as they have a plan on the server, otherwise the step they are on. */
export function meetStep(serverState: "off" | "waiting" | "intro" | "matched" | undefined, editing: boolean, wanted: MeetStep): MeetStep {
  if (!serverState || serverState === "off") return wanted === 3 ? 1 : wanted;
  return editing ? (wanted === 3 ? 1 : wanted) : 3;
}

/** The public page, carrying a UTM source so the visit counter can tell where people came from. */
export function strangerMeetLink(origin: string, source: string): string {
  const url = new URL(STRANGER_MEET.pagePath, origin);
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_campaign", "stranger-meet-2026");
  return url.toString();
}

/** In-app link used by the landing page and the welcome screen: opens Stranger Meet after sign-in. */
export const strangerMeetAppPath = `/app/?${STRANGER_MEET.appQuery}`;
