import type { Duo, Match } from "../types/models";

/**
 * Friend introductions: suggest two people you know on Paire (matches or your Duo partner) to
 * each other. Each sees the other's profile and who suggested it; a match needs both to say yes.
 * The server (firebase/functions/src/friendIntros.ts) checks everything again.
 */
export type IntroCandidate = { uid: string; name: string; photoUrl: string | null; duo: boolean };

/** Your Duo partner first, then one-to-one matches (newest activity first), each person once. */
export function introCandidates(matches: Match[], uid: string, duo: Duo | null, partnerUid: string | null): IntroCandidate[] {
  const seen = new Set<string>();
  const out: IntroCandidate[] = [];
  if (duo && partnerUid) {
    seen.add(partnerUid);
    out.push({ uid: partnerUid, name: duo.profiles[partnerUid]?.displayName ?? "Your Duo partner", photoUrl: duo.profiles[partnerUid]?.photoUrl ?? null, duo: true });
  }
  for (const match of [...matches].sort((a, b) => b.lastActivityAt - a.lastActivityAt)) {
    if (match.kind === "duo" || match.active === false) continue;
    const other = match.participants.find((p) => p !== uid);
    if (!other || seen.has(other)) continue;
    seen.add(other);
    out.push({ uid: other, name: match.profiles[other]?.displayName ?? "Paire member", photoUrl: match.profiles[other]?.photoUrl ?? null, duo: false });
  }
  return out;
}

/** Toggle someone in or out; picking a third replaces the earliest pick. */
export function pickTwo(current: string[], uid: string): string[] {
  if (current.includes(uid)) return current.filter((p) => p !== uid);
  return [...current, uid].slice(-2);
}

export const FRIEND_INTRO_NOTE =
  "Free, for adults 18+. Introductions only reach people who would see each other in Discover anyway, never anyone who has turned them off, and at most three a day from each member. Nothing happens unless both say yes. Each sender needs Plus or Unlimited Chat to message a mutual match.";
