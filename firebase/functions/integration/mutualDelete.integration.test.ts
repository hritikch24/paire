/**
 * "Delete together" against the emulators:
 *   firebase emulators:exec --project demo-muse --only auth,firestore \
 *     "npm --prefix firebase/functions run test:integration -- mutualDelete"
 */
import { randomUUID } from "crypto";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

if (!getApps().length) initializeApp({ projectId: "demo-muse", storageBucket: "demo-muse.appspot.com" });
const db = getFirestore();
// eslint-disable-next-line @typescript-eslint/no-require-imports
const md = require("../src/mutualDelete") as typeof import("../src/mutualDelete");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pairId } = require("../src/lib/ids") as typeof import("../src/lib/ids");

const secondsAgo = (s: number) => Math.floor(Date.now() / 1000) - s;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = <T>(fn: { run: (r: any) => T }, uid: string, data: unknown = {}, authTime = secondsAgo(30)) =>
  fn.run({ data, auth: { uid, token: { email_verified: true, auth_time: authTime } }, rawRequest: {}, acceptsStreaming: false });

async function member(): Promise<string> {
  const uid = (await getAuth().createUser({ email: `mutual-delete-${randomUUID()}@example.com`, emailVerified: true })).uid;
  await db.doc(`users/${uid}`).set({ uid, displayName: "Fictional member", gender: "woman", age: 29, photoUrls: [], onboardingComplete: true, isDiscoverable: true });
  await db.doc(`users/${uid}/private/settings`).set({ notifications: { matches: false, messages: false } });
  await db.doc(`moderation/${uid}`).set({ status: "ok", emailVerified: true, cohort: "test" });
  return uid;
}
async function matched(a: string, b: string, extra = {}) {
  const id = pairId(a, b);
  await db.doc(`matches/${id}`).set({ participants: [a, b].sort(), active: true, ...extra });
  return id;
}
const authUserExists = (uid: string) => getAuth().getUser(uid).then(() => true, () => false);

test("both accounts are erased only after the second person says yes", async () => {
  const a = await member(), b = await member(), id = await matched(a, b);
  await call(md.requestMutualDelete, a, { matchId: id });
  expect((await db.doc(`matches/${id}`).get()).get("mutualDelete")).toMatchObject({ status: "pending", requestedBy: a });
  // Nothing has gone yet.
  expect((await db.doc(`users/${a}`).get()).exists).toBe(true);
  expect((await db.doc(`users/${b}`).get()).exists).toBe(true);

  await expect(call(md.answerMutualDelete, a, { matchId: id, action: "accept" })).rejects.toThrow(/other person has to answer/);
  await expect(call(md.requestMutualDelete, b, { matchId: id })).rejects.toThrow(/already asked you/);
  expect((await db.doc(`users/${b}`).get()).exists).toBe(true);

  expect(await call(md.answerMutualDelete, b, { matchId: id, action: "accept" })).toEqual({ ok: true, deleted: true });
  for (const uid of [a, b]) {
    expect((await db.doc(`users/${uid}`).get()).exists).toBe(false);
    expect((await db.doc(`users/${uid}/private/settings`).get()).exists).toBe(false);
    expect(await authUserExists(uid)).toBe(false);
  }
  expect((await db.doc(`matches/${id}`).get()).exists).toBe(false);
});

test("a no keeps everything, and the person who asked can't ask again for a week", async () => {
  const a = await member(), b = await member(), id = await matched(a, b);
  await call(md.requestMutualDelete, a, { matchId: id });
  expect(await call(md.answerMutualDelete, b, { matchId: id, action: "decline" })).toEqual({ ok: true, deleted: false });
  expect((await db.doc(`users/${a}`).get()).exists).toBe(true);
  expect((await db.doc(`users/${b}`).get()).exists).toBe(true);
  expect((await db.doc(`matches/${id}`).get()).get("mutualDelete")).toMatchObject({ status: "declined", respondedBy: b });
  await expect(call(md.requestMutualDelete, a, { matchId: id })).rejects.toThrow(/ask again in a week/);
  // The one who said no is free to ask.
  await call(md.requestMutualDelete, b, { matchId: id });
  expect((await db.doc(`matches/${id}`).get()).get("mutualDelete")).toMatchObject({ status: "pending", requestedBy: b });
});

test("the asker can withdraw; nobody else can", async () => {
  const a = await member(), b = await member(), outsider = await member(), id = await matched(a, b);
  await call(md.requestMutualDelete, a, { matchId: id });
  await expect(call(md.answerMutualDelete, b, { matchId: id, action: "cancel" })).rejects.toThrow(/Only the person who asked/);
  await expect(call(md.answerMutualDelete, outsider, { matchId: id, action: "accept" })).rejects.toThrow(/one-to-one match/);
  await call(md.answerMutualDelete, a, { matchId: id, action: "cancel" });
  expect((await db.doc(`matches/${id}`).get()).get("mutualDelete")).toBeUndefined();
  await expect(call(md.answerMutualDelete, b, { matchId: id, action: "accept" })).rejects.toThrow(/no open request/);
});

test("a stale sign-in can neither ask nor accept", async () => {
  const a = await member(), b = await member(), id = await matched(a, b);
  await expect(call(md.requestMutualDelete, a, { matchId: id }, secondsAgo(3600))).rejects.toThrow(/confirm with your password or Google/);
  await call(md.requestMutualDelete, a, { matchId: id });
  await expect(call(md.answerMutualDelete, b, { matchId: id, action: "accept" }, secondsAgo(3600))).rejects.toThrow(/confirm with your password or Google/);
  expect((await db.doc(`users/${b}`).get()).exists).toBe(true);
});

test("a lapsed request can't be accepted", async () => {
  const a = await member(), b = await member(), id = await matched(a, b);
  await call(md.requestMutualDelete, a, { matchId: id });
  await db.doc(`matches/${id}`).update({ "mutualDelete.expiresAt": Date.now() - 1000 });
  await expect(call(md.answerMutualDelete, b, { matchId: id, action: "accept" })).rejects.toThrow(/no open request/);
  expect((await db.doc(`users/${a}`).get()).exists).toBe(true);
});

test("duo chats and ended matches are refused", async () => {
  const a = await member(), b = await member();
  const id = await matched(a, b, { kind: "duo" });
  await expect(call(md.requestMutualDelete, a, { matchId: id })).rejects.toThrow(/one-to-one match/);
  await db.doc(`matches/${id}`).update({ kind: "pair", active: false });
  await expect(call(md.requestMutualDelete, a, { matchId: id })).rejects.toThrow(/one-to-one match/);
  await expect(call(md.requestMutualDelete, a, { matchId: "not a match id" })).rejects.toThrow(/isn't available/);
});
