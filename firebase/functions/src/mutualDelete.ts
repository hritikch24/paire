import { DocumentReference, FieldValue } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { adminAuth, db } from "./admin";
import { purgeUserData } from "./account";
import { REGION } from "./config";
import { requireAuth } from "./lib/auth";

/**
 * "Delete together": two matched members who found each other can erase both accounts.
 *
 * Nothing is deleted on one person's say-so. One member asks inside the chat, the other must
 * approve, and both must have signed in again within the last few minutes, so a stolen or
 * left-open session can't wipe two accounts. A request lapses after 24 hours, the other person
 * can say no, and after a "no" the same person can't ask again for a week.
 *
 * The request lives on the match document as `mutualDelete`. Members can read it with the match
 * but the rules let only Cloud Functions write it.
 */
export const MUTUAL_DELETE_TTL_MS = 24 * 60 * 60 * 1000;
export const MUTUAL_DELETE_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
export const FRESH_SIGN_IN_MS = 10 * 60 * 1000;

export type MutualDeleteState = {
  status: "pending" | "declined";
  requestedBy: string;
  requestedAt: number;
  expiresAt: number;
  respondedBy?: string;
  respondedAt?: number;
};

/** The member must have just proved who they are: the same bar as the in-app "Delete account". */
export function requireFreshSignIn(authTimeSeconds: unknown, now = Date.now()): void {
  const authTime = typeof authTimeSeconds === "number" ? authTimeSeconds * 1000 : 0;
  if (!authTime || now - authTime > FRESH_SIGN_IN_MS) {
    throw new HttpsError("failed-precondition", "Please confirm with your password or Google first.");
  }
}

/** Decides what a request does, so the rules are testable without a database. */
export function decideRequest(state: MutualDeleteState | undefined, uid: string, now: number): "create" {
  if (state?.status === "pending" && state.expiresAt > now) {
    throw new HttpsError("already-exists", state.requestedBy === uid
      ? "You already asked. We're waiting for their answer."
      : "They already asked you. Open the chat to answer.");
  }
  if (state?.status === "declined" && state.requestedBy === uid && now - (state.respondedAt ?? 0) < MUTUAL_DELETE_COOLDOWN_MS) {
    throw new HttpsError("failed-precondition", "They said no. You can ask again in a week.");
  }
  return "create";
}

type Loaded = { ref: DocumentReference; participants: [string, string]; state?: MutualDeleteState };

async function loadPair(matchId: unknown, uid: string): Promise<Loaded> {
  if (typeof matchId !== "string" || !/^[A-Za-z0-9]{1,128}_[A-Za-z0-9]{1,128}$/.test(matchId)) {
    throw new HttpsError("invalid-argument", "That chat isn't available.");
  }
  const ref = db.doc(`matches/${matchId}`);
  const snap = await ref.get();
  const participants = snap.get("participants") as string[] | undefined;
  if (!snap.exists || !participants || participants.length !== 2 || !participants.includes(uid)
    || snap.get("kind") === "duo" || snap.get("active") === false) {
    throw new HttpsError("failed-precondition", "Delete together works only in a one-to-one match that's still open.");
  }
  return { ref, participants: participants as [string, string], state: snap.get("mutualDelete") as MutualDeleteState | undefined };
}

/** Member A asks to erase both accounts. */
export const requestMutualDelete = onCall(
  { region: REGION, timeoutSeconds: 60 },
  async (request) => {
    const uid = requireAuth(request);
    requireFreshSignIn(request.auth?.token.auth_time);
    const { ref, state } = await loadPair((request.data as { matchId?: unknown })?.matchId, uid);
    const now = Date.now();
    decideRequest(state, uid, now);
    const next: MutualDeleteState = { status: "pending", requestedBy: uid, requestedAt: now, expiresAt: now + MUTUAL_DELETE_TTL_MS };
    await ref.update({ mutualDelete: next });
    logger.info("Mutual delete requested", { matchId: ref.id, by: uid });
    return { ok: true, expiresAt: next.expiresAt };
  }
);

/** Member B answers (accept, decline) or member A withdraws (cancel). Accepting erases both accounts. */
export const answerMutualDelete = onCall(
  { region: REGION, timeoutSeconds: 300, memory: "512MiB", secrets: ["DIDIT_API_KEY"] },
  async (request) => {
    const uid = requireAuth(request);
    const data = request.data as { matchId?: unknown; action?: unknown };
    const action = data?.action;
    if (action !== "accept" && action !== "decline" && action !== "cancel") throw new HttpsError("invalid-argument", "Choose accept, decline or cancel.");
    if (action === "accept") requireFreshSignIn(request.auth?.token.auth_time);
    const { ref, participants, state } = await loadPair(data?.matchId, uid);
    const now = Date.now();
    if (state?.status !== "pending" || state.expiresAt <= now) throw new HttpsError("failed-precondition", "There's no open request. It may have expired.");

    if (action === "cancel") {
      if (state.requestedBy !== uid) throw new HttpsError("permission-denied", "Only the person who asked can withdraw it.");
      await ref.update({ mutualDelete: FieldValue.delete() });
      return { ok: true, deleted: false };
    }
    if (state.requestedBy === uid) throw new HttpsError("permission-denied", "The other person has to answer.");

    if (action === "decline") {
      await ref.update({ mutualDelete: { ...state, status: "declined", respondedBy: uid, respondedAt: now } });
      return { ok: true, deleted: false };
    }

    // Accepted by the other person, with a fresh sign-in on both sides (the asker's was checked when they asked).
    for (const member of participants) {
      await purgeUserData(member);
      try {
        await adminAuth().deleteUser(member);
      } catch (error) {
        if ((error as { code?: string }).code !== "auth/user-not-found") throw error;
      }
    }
    logger.info("Mutual delete completed", { matchId: ref.id });
    return { ok: true, deleted: true };
  }
);
