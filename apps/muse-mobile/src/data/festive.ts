/**
 * Christmas & New Year 2026 in the browser app: a light, client-only seasonal layer
 * (docs/PRD-christmas-newyear-2026.md). Dates are India time and inclusive. Everything here
 * switches itself off after the last day. No prices, offers or server data.
 */
export const FESTIVE_SEASON = { id: "festive-2026", opensOn: "2026-12-20", christmasUntil: "2026-12-25", lastDay: "2027-01-02" } as const;

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const istDate = (now: number) => new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);

export type FestivePhase = "christmas" | "newyear";

/** Christmas copy until 25 Dec, New Year copy from 26 Dec, null outside the season. */
export function festivePhase(now = Date.now()): FestivePhase | null {
  const today = istDate(now);
  if (today < FESTIVE_SEASON.opensOn || today > FESTIVE_SEASON.lastDay) return null;
  return today <= FESTIVE_SEASON.christmasUntil ? "christmas" : "newyear";
}

export const festiveOpen = (now = Date.now()) => festivePhase(now) !== null;

/**
 * The seasonal profile question. It is a self-described plan, not an event: Paire hosts nothing,
 * and nobody is asked where or with whom they live.
 */
export const FESTIVE_QUESTION: { id: string; question: string; options: string[] } = {
  id: "festive-plans-2026",
  question: "Christmas & New Year plans?",
  options: ["Cake & coffee date", "Christmas lights walk", "Christmas with family", "NYE with friends", "Quiet NYE at home", "Open to new plans"]
};

const LINES: Record<FestivePhase, string[]> = {
  christmas: [
    "Plum cake or brownies: which one is the real Christmas dessert?",
    "Lights walk or a cosy movie night: what's your kind of December evening?",
    "What makes this week feel like the holidays for you?",
    "Best year-end tradition in your family or friend group?"
  ],
  newyear: [
    "Big New Year's Eve plans, or asleep before midnight?",
    "One thing you're leaving in 2026 and one you're taking into 2027?",
    "What's on your 2027 list that isn't a resolution?",
    "Perfect 1 January: lazy brunch or an early start?"
  ]
};

const hash = (value: string) => {
  let total = 0;
  for (let i = 0; i < value.length; i += 1) total = (total * 31 + value.charCodeAt(i)) >>> 0;
  return total;
};

/**
 * Two openers for an empty chat, stable for a match (no reshuffling on every render). When they
 * shared a holiday plan, the first one asks about it. Never sent automatically.
 */
export function festiveIcebreakers(seed: string, theirAnswer?: string | null, now = Date.now()): string[] {
  const phase = festivePhase(now);
  if (!phase) return [];
  const lines = LINES[phase];
  const first = hash(seed) % lines.length;
  const answer = theirAnswer && FESTIVE_QUESTION.options.includes(theirAnswer) ? theirAnswer : null;
  return answer
    ? [`Saw "${answer}" on your profile. What's the plan?`, lines[first]]
    : [lines[first], lines[(first + 1) % lines.length]];
}
