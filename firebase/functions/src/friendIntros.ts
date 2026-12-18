import { FieldPath, Transaction } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { db } from "./admin";
import { REGION } from "./config";
import { activeDuoOf } from "./duos";
import { member, review } from "./introductions";
import { requireAuth } from "./lib/auth";
import {
  FRIEND_INTRO_COOLDOWN_DAYS,
  FRIEND_INTRO_DAYS,
  FRIEND_INTROS_PER_DAY,
  afterYes,
  introPair,
  introducerName,
} from "./lib/friendIntros";
import { pairId } from "./lib/ids";
import { buildMatchDoc } from "./lib/matchDoc";
import { sendPushToUser } from "./push";
import { consumeDailyQuota } from "./quota";
import { requireVerifiedUsers, verifiedUsers } from "./trust";
import { WEB_PUSH_SECRETS } from "./webPush";

/**
 * Friend introductions ("I think you two would get on"). See lib/friendIntros.ts.
 *
 * - friendIntros/{pairId}: one open introduction per pair: { by, users, answers, until, expireAt }.
 * - friendIntroPrefs/{uid}: { off } when a member has turned friend introductions off.
 * Both are server-only (no client rules), like the other introduction pools.
 */
const DAY = 86400000;
const intros = () => db.collection("friendIntros");
const prefs = (uid: string) => db.doc("friendIntroPrefs/" + uid);
/** One message for every reason, so the introducer can't learn which applies. */
const cannot = () =>
  new HttpsError(
    "failed-precondition",
    "We can't introduce these two right now. One of them may have turned friend introductions off, they may already know each other on Paire, or they may not fit each other's settings.",
  );
const gone = () => new HttpsError("failed-precondition", "This introduction is no longer available.");

/** True when `uid` has an active match with `other`, or `other` is their Duo partner. */
async function knows(tx: Transaction, uid: string, other: string): Promise<boolean> {
  const match = await tx.get(db.doc("matches/" + pairId(uid, other)));
  if (match.exists && match.get("active") === true) return true;
  const duo = await activeDuoOf(uid, tx);
  return Boolean(duo && (duo.get("members") as string[] | undefined)?.includes(other));
}

const blockDocs = (x: string, y: string) => [
  db.doc("blocks/" + x + "/blocked/" + y),
  db.doc("blocks/" + y + "/blocked/" + x),
];

export const friendIntroduction = onCall({ region: REGION, secrets: WEB_PUSH_SECRETS }, async (request) => {
  const uid = requireAuth(request),
    { action } = request.data ?? {};

  if (action === "list") {
    const now = Date.now();
    const [snap, pref] = await Promise.all([
      intros().where("users", "array-contains", uid).limit(10).get(),
      prefs(uid).get(),
    ]);
    const received = [];
    for (const doc of snap.docs) {
      if (!(doc.get("until") > now)) continue;
      const other = (doc.get("users") as string[]).find((x) => x !== uid);
      if (!other) continue;
      const card = await db.runTransaction(
        async (tx) => {
          if (!(await verifiedUsers([other], tx)).has(other)) return null;
          return review(tx, await member(tx, uid), await member(tx, other), "friend");
        },
        { readOnly: true },
      );
      if (!card) continue;
      const by = doc.get("by") ? await db.doc("users/" + doc.get("by")).get() : null;
      received.push({
        id: doc.id,
        by: introducerName(by?.get("displayName")),
        profile: card.profile,
        shared: card.shared,
        accepted: doc.get("answers")?.[uid] === true,
      });
    }
    return { received, off: pref.get("off") === true };
  }

  if (action === "create") {
    const pair = introPair(uid, request.data?.a, request.data?.b);
    if (!pair) throw new HttpsError("invalid-argument", "Choose two different people you know on Paire.");
    // Every attempt counts, so the limit also stops anyone probing who is eligible for whom.
    const left = await consumeDailyQuota(uid, "friendIntros", FRIEND_INTROS_PER_DAY);
    const [a, b] = pair,
      id = pairId(a, b);
    const name = await db.runTransaction(async (tx) => {
      const now = Date.now();
      if (!(await knows(tx, uid, a)) || !(await knows(tx, uid, b)))
        throw new HttpsError(
          "failed-precondition",
          "You can introduce people you've matched with, or your Duo partner.",
        );
      await requireVerifiedUsers([uid], tx);
      const [me, prefA, prefB, open, seen, ...blocks] = await tx.getAll(
        db.doc("users/" + uid),
        prefs(a),
        prefs(b),
        intros().doc(id),
        db.doc("introHistory/friend_" + id),
        ...blockDocs(uid, a),
        ...blockDocs(uid, b),
      );
      const verified = await verifiedUsers([a, b], tx);
      if (
        prefA.get("off") === true ||
        prefB.get("off") === true ||
        open.get("until") > now ||
        seen.get("until") > now ||
        blocks.some((s) => s.exists) ||
        !verified.has(a) ||
        !verified.has(b)
      )
        throw cannot();
      const ma = await member(tx, a),
        mb = await member(tx, b);
      // Both directions, so each of them can be shown the other's card.
      if (!(await review(tx, ma, mb, "friend")) || !(await review(tx, mb, ma, "friend"))) throw cannot();
      tx.set(intros().doc(id), {
        by: uid,
        users: pair,
        answers: {},
        createdAt: now,
        until: now + FRIEND_INTRO_DAYS * DAY,
        expireAt: new Date(now + FRIEND_INTRO_DAYS * DAY),
      });
      tx.set(db.doc("introHistory/friend_" + id), {
        members: pair,
        until: now + FRIEND_INTRO_COOLDOWN_DAYS * DAY,
        expireAt: new Date(now + FRIEND_INTRO_COOLDOWN_DAYS * DAY),
      });
      return introducerName(me.get("displayName"));
    });
    for (const to of pair)
      await sendPushToUser(to, {
        kind: "matches",
        title: "A friend introduced you",
        body: `${name} thinks you'd get on with someone on Paire. Take a look.`,
        data: { type: "friend" },
        tag: "friend-" + id,
      });
    return { sent: true, left };
  }

  if (action === "answer") {
    const id = request.data?.id,
      yes = request.data?.yes === true;
    if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,260}$/.test(id))
      throw new HttpsError("invalid-argument", "Choose an introduction.");
    const outcome = await db.runTransaction(async (tx) => {
      const now = Date.now(),
        ref = intros().doc(id),
        intro = await tx.get(ref);
      const users = intro.get("users") as string[] | undefined;
      if (!intro.exists || !users?.includes(uid) || !(intro.get("until") > now)) throw gone();
      const other = users.find((x) => x !== uid)!;
      if (!yes) {
        tx.delete(ref);
        return { state: "closed" as const };
      }
      await requireVerifiedUsers([uid], tx);
      const me = await member(tx, uid),
        them = await member(tx, other);
      const card = (await verifiedUsers([other], tx)).has(other)
        ? await review(tx, me, them, "friend")
        : null;
      if (!card) {
        tx.delete(ref);
        return { state: "closed" as const };
      }
      if (afterYes(intro.get("answers"), other) === "matched") {
        const match = buildMatchDoc({
          uid,
          targetUid: other,
          me: me.person,
          target: them.person,
          superLikedBy: [],
          notes: {},
          firstMove: {
            [uid]: me.settings?.firstMove === true,
            [other]: them.settings?.firstMove === true,
          },
          source: "friend",
        });
        tx.create(db.doc("matches/" + match.id), match.data);
        tx.delete(ref);
        return {
          state: "matched" as const,
          matchId: match.id,
          other,
          name: introducerName(me.person?.displayName),
        };
      }
      tx.update(ref, new FieldPath("answers", uid), true);
      return { state: "waiting" as const };
    });
    if (outcome.state === "matched") {
      await sendPushToUser(outcome.other, {
        kind: "matches",
        title: "It's a match! ✨",
        body: `You and ${outcome.name} both said yes to a friend's introduction. Say hi!`,
        data: { type: "match", matchId: outcome.matchId },
        tag: "match-" + outcome.matchId,
      });
      return { state: "matched", matchId: outcome.matchId };
    }
    return outcome;
  }

  if (action === "settings") {
    const off = request.data?.off === true;
    await prefs(uid).set({ off, updatedAt: Date.now() });
    if (off) {
      // Turning it off also closes anything still waiting for this member.
      const open = await intros().where("users", "array-contains", uid).get();
      await Promise.all(open.docs.map((doc) => doc.ref.delete()));
    }
    return { off };
  }

  throw new HttpsError("invalid-argument", "Choose an action.");
});

/** Account deletion: their setting, introductions they're in and ones they made. */
export async function purgeFriendIntros(uid: string): Promise<void> {
  const [mine, made] = await Promise.all([
    intros().where("users", "array-contains", uid).get(),
    intros().where("by", "==", uid).get(),
  ]);
  await Promise.all([...mine.docs, ...made.docs].map((doc) => doc.ref.delete()));
  await prefs(uid).delete();
}
