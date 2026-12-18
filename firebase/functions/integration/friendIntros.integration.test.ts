import { randomUUID } from "node:crypto";
import { db } from "../src/admin";
import { friendIntroduction, purgeFriendIntros } from "../src/friendIntros";
import { pairId } from "../src/lib/ids";

const req = (uid: string, data: object) => ({ auth: { uid, token: {} }, data }) as never;
const call = (uid: string, action: string, extra = {}) =>
  friendIntroduction.run(req(uid, { action, ...extra })) as Promise<Record<string, unknown>>;
const list = async (uid: string) =>
  (await call(uid, "list")) as { received: Array<Record<string, unknown>>; off: boolean };

async function seed(gender: string, name = "Fixture") {
  const uid = randomUUID();
  await db.doc("users/" + uid).set({
    age: 29,
    gender,
    displayName: name,
    onboardingComplete: true,
    isDiscoverable: true,
    vibes: ["chai"],
    photoUrls: [],
  });
  await db.doc("moderation/" + uid).set({ emailVerified: true, status: "ok" });
  return uid;
}
/** An active one-to-one match, the way the introducer "knows" someone. */
const matchOf = (x: string, y: string) =>
  db.doc("matches/" + pairId(x, y)).set({ active: true, participants: [x, y].sort(), kind: "pair" });

beforeEach(async () => {
  await db.doc("runtime/trust").set({ requireVerification: false }, { merge: true });
});

test("friend introduction: only people you know, both must say yes, the introducer learns nothing", async () => {
  const intro = await seed("woman", "Priya Shah"),
    a = await seed("man"),
    b = await seed("woman"),
    stranger = await seed("man");
  await matchOf(intro, a);
  await matchOf(intro, b);

  await expect(call(stranger, "create", { a, b })).rejects.toThrow("matched with");
  await expect(call(intro, "create", { a, b: a })).rejects.toThrow("two different people");
  await expect(call(intro, "create", { a, b: intro })).rejects.toThrow("two different people");

  expect(await call(intro, "create", { a, b })).toEqual({ sent: true, left: 2 });
  const id = pairId(a, b),
    stored = await db.doc("friendIntros/" + id).get();
  expect(Object.keys(stored.data()!).sort()).toEqual(["answers", "by", "createdAt", "expireAt", "until", "users"]);
  expect(stored.get("users")).toEqual([a, b].sort());

  // Each sees the other's card and who suggested it; the introducer sees nothing.
  const forA = await list(a);
  expect(forA.received).toHaveLength(1);
  expect(forA.received[0]).toMatchObject({ id, by: "Priya", accepted: false, profile: { uid: b } });
  expect((await list(b)).received[0]).toMatchObject({ profile: { uid: a } });
  expect((await list(intro)).received).toEqual([]);

  // The same pair can't be introduced again (open now, then a 30-day cooldown).
  await expect(call(intro, "create", { a, b })).rejects.toThrow("can't introduce these two");

  expect(await call(a, "answer", { id, yes: true })).toEqual({ state: "waiting" });
  expect((await db.doc("matches/" + id).get()).exists).toBe(false);
  expect((await list(a)).received[0]).toMatchObject({ accepted: true });
  await expect(call(stranger, "answer", { id, yes: true })).rejects.toThrow("no longer available");

  expect(await call(b, "answer", { id, yes: true })).toEqual({ state: "matched", matchId: id });
  const match = await db.doc("matches/" + id).get();
  expect(match.get("source")).toBe("friend");
  expect(match.get("active")).toBe(true);
  expect((await db.doc("friendIntros/" + id).get()).exists).toBe(false);
  expect((await db.doc("swipes/" + a + "/outgoing/" + b).get()).exists).toBe(false);
  expect((await db.doc("swipes/" + b + "/outgoing/" + a).get()).exists).toBe(false);
});

test("a no closes it quietly; opting out stops new ones and closes open ones; three tries a day", async () => {
  const intro = await seed("man"),
    a = await seed("man"),
    b = await seed("woman"),
    c = await seed("woman");
  for (const x of [a, b, c]) await matchOf(intro, x);

  await call(intro, "create", { a, b });
  expect(await call(b, "answer", { id: pairId(a, b), yes: false })).toEqual({ state: "closed" });
  expect((await list(a)).received).toEqual([]);
  expect((await db.doc("matches/" + pairId(a, b)).get()).exists).toBe(false);

  expect(await call(c, "settings", { off: true })).toEqual({ off: true });
  expect((await list(c)).off).toBe(true);
  await expect(call(intro, "create", { a, b: c })).rejects.toThrow("can't introduce these two");

  // Two attempts used (one failed). The third is allowed to try, the fourth is refused outright.
  await expect(call(intro, "create", { a: b, b: c })).rejects.toThrow("can't introduce these two");
  await expect(call(intro, "create", { a, b: c })).rejects.toThrow("limit");
});

test("a Duo partner counts as someone you know; blocks and opt-out close things; account deletion clears them", async () => {
  const intro = await seed("woman"),
    partner = await seed("man"),
    b = await seed("woman"),
    c = await seed("woman");
  await db.collection("duos").add({ members: [intro, partner].sort(), status: "active", lastActiveAt: Date.now() });
  await matchOf(intro, b);
  await matchOf(intro, c);

  expect(await call(intro, "create", { a: partner, b })).toMatchObject({ sent: true });
  expect((await list(partner)).received[0]).toMatchObject({ profile: { uid: b } });

  // A block between the two hides the card and closes it on answer.
  await db.doc("blocks/" + b + "/blocked/" + partner).set({ at: Date.now() });
  expect((await list(partner)).received).toEqual([]);
  expect(await call(partner, "answer", { id: pairId(partner, b), yes: true })).toEqual({ state: "closed" });

  // Turning introductions off closes what is still open.
  expect(await call(intro, "create", { a: partner, b: c })).toMatchObject({ sent: true });
  await call(c, "settings", { off: true });
  expect((await db.doc("friendIntros/" + pairId(partner, c)).get()).exists).toBe(false);
  await call(c, "settings", { off: false });

  const other = await seed("man");
  await matchOf(other, partner);
  await matchOf(other, c);
  await db.doc("introHistory/friend_" + pairId(partner, c)).delete();
  expect(await call(other, "create", { a: partner, b: c })).toMatchObject({ sent: true });
  await purgeFriendIntros(other);
  expect((await db.doc("friendIntros/" + pairId(partner, c)).get()).exists).toBe(false);
});
