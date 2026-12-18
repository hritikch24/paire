import { checkoutFunnel, cityDensity, firstReciprocalAt, isAutomated, medianHours, MIN_COHORT, retention, share, weeklyReciprocal } from "../src/lib/growthMetrics";
import { customerCounts } from "../src/lib/revenue";

const DAY = 86_400_000;
const none = () => false;

describe("north star: weekly members in two-way conversations", () => {
  it("counts only this week's senders in threads where someone else has written", () => {
    const result = weeklyReciprocal([
      { participants: ["a", "b"], recentSenders: ["a"], everSenders: ["a", "b"] },
      { participants: ["c", "d"], recentSenders: ["c"], everSenders: ["c"] },
      { participants: ["e", "f"], recentSenders: ["e", "f"], everSenders: ["e", "f"] },
      { participants: ["a", "g"], recentSenders: ["a", "g"], everSenders: ["a", "g"] }
    ], none);
    expect(result).toEqual({ members: 4, conversations: 3 });
  });

  it("skips threads with excluded accounts and senders who aren't participants", () => {
    expect(weeklyReciprocal([{ participants: ["a", "bot"], recentSenders: ["a", "bot"], everSenders: ["a", "bot"] }], (uid) => uid === "bot")).toEqual({ members: 0, conversations: 0 });
    expect(weeklyReciprocal([{ participants: ["a", "b"], recentSenders: ["a", "x"], everSenders: ["a", "x"] }], none)).toEqual({ members: 0, conversations: 0 });
  });

  it("finds when a conversation became two-way", () => {
    expect(firstReciprocalAt([{ senderId: "a", at: 5 }, { senderId: "a", at: 7 }, { senderId: "b", at: 9 }])).toBe(9);
    expect(firstReciprocalAt([{ senderId: "b", at: 9 }, { senderId: "a", at: 1 }])).toBe(9);
    expect(firstReciprocalAt([{ senderId: "a", at: 1 }, { senderId: "a", at: 2 }])).toBeNull();
    expect(firstReciprocalAt([])).toBeNull();
  });
});

describe("minimum cohorts", () => {
  it("hides rates and medians for small groups", () => {
    expect(share(3, MIN_COHORT - 1)).toBeNull();
    expect(share(5, 20)).toBe(25);
    expect(medianHours(Array(MIN_COHORT - 1).fill(DAY))).toEqual({ count: MIN_COHORT - 1, hours: null });
    expect(medianHours([...Array(10).fill(3_600_000), ...Array(10).fill(7_200_000)]).hours).toBe(1.5);
    expect(medianHours([...Array(20).fill(DAY), -5, NaN]).count).toBe(20);
  });

  it("groups small cities and never shows a city under the minimum", () => {
    const cities = [...Array(25).fill("Delhi"), ...Array(5).fill("delhi "), ...Array(19).fill("Pune"), "", null, 4];
    const result = cityDensity(cities);
    expect(result.cities).toEqual([{ city: "Delhi", members: 30 }]);
    expect(result.otherMembers).toBe(19);
    expect(result.unknown).toBe(3);
  });
});

describe("retention", () => {
  const now = 100 * DAY;
  it("uses only members old enough to have come back", () => {
    const members = [
      ...Array(15).fill(0).map(() => ({ createdAt: now - 10 * DAY, lastActiveAt: now - 1 * DAY })),
      ...Array(10).fill(0).map(() => ({ createdAt: now - 10 * DAY, lastActiveAt: now - 10 * DAY })),
      { createdAt: now - 0.5 * DAY, lastActiveAt: now }
    ];
    expect(retention(members, now, 1)).toEqual({ eligible: 25, returned: 15, rate: 60 });
    expect(retention(members, now, 7)).toEqual({ eligible: 25, returned: 15, rate: 60 });
    expect(retention(members, now, 30)).toEqual({ eligible: 0, returned: 0, rate: null });
  });
});

describe("accounts left out", () => {
  it("recognises the outreach accounts only by hash", () => {
    expect(isAutomated("someone-else")).toBe(false);
    expect(isAutomated("")).toBe(false);
  });

  it("counts paying members and refunds without test or support accounts", () => {
    const order = (id: string, uid: string, status: string, extra: Record<string, unknown> = {}) => ({ id, uid, source: "razorpay" as const, status, currency: "INR", amountPaise: 34900, ...extra });
    const result = customerCounts([
      order("1", "a", "paid"), order("2", "a", "paid"), order("3", "b", "paid"), order("4", "t", "paid"), order("5", "support_x", "paid"),
      order("6", "c", "refunded"), order("7", "d", "chargeback"), order("8", "e", "refunded", { mode: "test" }), order("9", "f", "failed")
    ], [], new Set(["t"]));
    expect(result).toEqual({ payingMembers: 2, refundedOrders: 2, refundedRupees: 698 });
  });
});

describe("checkout funnel", () => {
  const ts = (ms: number) => ({ toMillis: () => ms });
  it("counts distinct members who opened and paid, without test orders or excluded accounts", () => {
    const orders = [
      { uid: "a", createdAt: 1000, status: "created" },
      { uid: "a", createdAt: ts(2000), status: "paid" },
      { uid: "b", createdAt: 1500, status: "created" },
      { uid: "c", createdAt: 1500, status: "approved", source: "upi" },
      { uid: "g", createdAt: 1500, status: "approved", source: "razorpay" },
      { uid: "d", createdAt: 1500, status: "paid", mode: "test" },
      { uid: "bot", createdAt: 1500, status: "paid" },
      { uid: "e", createdAt: 10, status: "paid" },
      { uid: null, createdAt: 1500, status: "paid" },
      { uid: "f", createdAt: "soon", status: "paid" }
    ];
    expect(checkoutFunnel(orders, 500, (uid) => uid === "bot")).toEqual({ started: 4, paid: 2, rate: null });
  });
  it("gives a rate once 20 members started", () => {
    const orders = Array.from({ length: 20 }, (_, i) => ({ uid: `m${i}`, createdAt: 900, status: i < 5 ? "paid" : "created" }));
    expect(checkoutFunnel(orders, 0, () => false)).toEqual({ started: 20, paid: 5, rate: 25 });
  });
});
