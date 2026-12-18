/**
 * Friend introductions: a member suggests two people they already know on Paire (a match or
 * their Duo partner) to each other. Each sees the other's public profile and who suggested it;
 * a match is made only when both say yes. The person who suggested it is never told the outcome.
 */

/** Days an introduction stays open before it quietly expires. */
export const FRIEND_INTRO_DAYS = 7;
/** Days before the same two people can be introduced again, whatever happened. */
export const FRIEND_INTRO_COOLDOWN_DAYS = 30;
/** Introductions one member can try per day (failed attempts count, which also limits probing). */
export const FRIEND_INTROS_PER_DAY = 3;

const UID = /^[A-Za-z0-9_-]{1,128}$/;

/** The two people to introduce, sorted; null unless both are valid, distinct and not the caller. */
export function introPair(caller: string, a: unknown, b: unknown): [string, string] | null {
  if (typeof a !== "string" || typeof b !== "string") return null;
  if (!UID.test(a) || !UID.test(b) || a === b || a === caller || b === caller) return null;
  return a < b ? [a, b] : [b, a];
}

/** What happens when `uid` says yes: a match if the other person already said yes, otherwise wait. */
export function afterYes(answers: unknown, other: string): "matched" | "waiting" {
  return answers && typeof answers === "object" && (answers as Record<string, unknown>)[other] === true
    ? "matched"
    : "waiting";
}

/** First name for "Aarav thinks you two would get on"; a neutral fallback when it is missing. */
export function introducerName(displayName: unknown): string {
  const first = typeof displayName === "string" ? displayName.trim().split(/\s+/)[0] : "";
  return first ? first.slice(0, 40) : "A friend";
}
