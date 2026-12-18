/**
 * Growth aggregates for the owner's Metrics page. Pure functions over minimal fields:
 * member ids, sender ids and timestamps only. No message text, photos, names or exact
 * locations ever reach these functions, and every rate or median needs a minimum
 * cohort so small groups can't be singled out.
 */

import { createHash } from "node:crypto";

export const MIN_COHORT = 20;
const DAY = 86_400_000;

/** The owner's two outreach accounts, as SHA-256 of their ids (no raw ids in the code). */
const AUTOMATED = new Set([
  "738ee926c46c8e0b16f19fa7a9a760c10186b1685ef5e060b8c69833404bb53f",
  "82beccdcd98d0c8838cc7143ed3e5de69a885fba09739cbd2e94ccf32e3f9a97"
]);
export const isAutomated = (uid: string) => AUTOMATED.has(createHash("sha256").update(uid).digest("hex"));

/** One active conversation: who is in it, who sent this week, who has ever sent. */
export type Thread = { participants: string[]; recentSenders: string[]; everSenders: string[] };

/**
 * North star: members who sent a message this week in a conversation where someone
 * else has also written (ever). Counts people, never reads what they wrote.
 */
export function weeklyReciprocal(threads: Thread[], excluded: (uid: string) => boolean): { members: number; conversations: number } {
  const members = new Set<string>();
  let conversations = 0;
  for (const thread of threads) {
    if (thread.participants.some(excluded)) continue;
    const ever = new Set(thread.everSenders.filter((uid) => thread.participants.includes(uid)));
    if (ever.size < 2) continue;
    const recent = [...new Set(thread.recentSenders)].filter((uid) => ever.has(uid));
    if (recent.length) conversations++;
    for (const uid of recent) members.add(uid);
  }
  return { members: members.size, conversations };
}

export type Joined = { createdAt: number; lastActiveAt: number };

/**
 * Rolling retention: of members who joined long enough ago (between `days + 1` and
 * `days + window` days), the share who were active at least `days` days after joining.
 */
export function retention(members: Joined[], now: number, days: number, window = 30): { eligible: number; returned: number; rate: number | null } {
  const eligible = members.filter((m) => m.createdAt <= now - (days + 1) * DAY && m.createdAt > now - (days + window) * DAY);
  const returned = eligible.filter((m) => m.lastActiveAt - m.createdAt >= days * DAY).length;
  return { eligible: eligible.length, returned, rate: eligible.length >= MIN_COHORT ? Math.round((returned / eligible.length) * 1000) / 10 : null };
}

/** Median of the values in hours (one decimal), or null below the minimum cohort. */
export function medianHours(values: number[]): { count: number; hours: number | null } {
  const sorted = values.filter((v) => Number.isFinite(v) && v >= 0).sort((a, b) => a - b);
  if (sorted.length < MIN_COHORT) return { count: sorted.length, hours: null };
  const mid = sorted.length / 2;
  const ms = sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2;
  return { count: sorted.length, hours: Math.round((ms / 3_600_000) * 10) / 10 };
}

/** When a conversation became two-way: the first message from a second distinct sender. */
export function firstReciprocalAt(messages: { senderId: string; at: number }[]): number | null {
  const seen = new Set<string>();
  for (const message of [...messages].sort((a, b) => a.at - b.at)) {
    seen.add(message.senderId);
    if (seen.size >= 2) return message.at;
  }
  return null;
}

/** Self-declared cities of active members; cities under the minimum are grouped. */
export function cityDensity(cities: unknown[], min = MIN_COHORT): { cities: { city: string; members: number }[]; otherMembers: number; unknown: number } {
  const counts = new Map<string, { label: string; members: number }>();
  let unknown = 0;
  for (const raw of cities) {
    const label = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ").slice(0, 40) : "";
    if (!label) { unknown++; continue; }
    const key = label.toLowerCase();
    const entry = counts.get(key) ?? { label, members: 0 };
    entry.members++;
    counts.set(key, entry);
  }
  const shown = [...counts.values()].filter((c) => c.members >= min).sort((a, b) => b.members - a.members).map((c) => ({ city: c.label, members: c.members }));
  const otherMembers = [...counts.values()].filter((c) => c.members < min).reduce((sum, c) => sum + c.members, 0);
  return { cities: shown, otherMembers, unknown };
}

/** A percentage with one decimal, or null when the base is under the minimum cohort. */
export function share(part: number, whole: number): number | null {
  return whole >= MIN_COHORT ? Math.round((part / whole) * 1000) / 10 : null;
}

export type OrderRow = { uid: unknown; createdAt: unknown; mode?: unknown; status?: unknown; source?: string };
/** Same rule as the revenue report: UPI orders are paid once approved, the others once paid. */
const isPaid = (order: OrderRow) => order.status === (order.source === "upi" ? "approved" : "paid");
const orderTime = (value: unknown) => {
  if (typeof value === "number") return value;
  const ms = (value as { toMillis?: () => number } | null)?.toMillis?.();
  return typeof ms === "number" ? ms : 0;
};

/**
 * Checkout funnel since `since`: members who opened a checkout (an order was created
 * for them) and how many of those have a paid order in the same window. Test-mode
 * orders and excluded accounts are left out.
 */
export function checkoutFunnel(orders: OrderRow[], since: number, excluded: (uid: string) => boolean): { started: number; paid: number; rate: number | null } {
  const started = new Set<string>(), paid = new Set<string>();
  for (const order of orders) {
    if (typeof order.uid !== "string" || !order.uid || excluded(order.uid) || order.mode === "test") continue;
    if (orderTime(order.createdAt) < since) continue;
    started.add(order.uid);
    if (isPaid(order)) paid.add(order.uid);
  }
  return { started: started.size, paid: paid.size, rate: share(paid.size, started.size) };
}

