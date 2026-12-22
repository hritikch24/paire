import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut
} from "./authSdk";
import { legal } from "../config/legal";
import { useAuthStore } from "../store/authStore";
import { useMatchesStore } from "../store/matchesStore";
import { isDisposableEmail } from "../utils/disposableEmail";
import { errorCode } from "./errors";
import { auth, callFunction } from "./firebase";
import { unregisterPushToken } from "./notificationService";
import { stopPresence } from "./presenceService";
import { reauthenticateWithGoogle } from "./googleAuth";
import { updatePrivateInfo } from "./profileService";
import { queryClient } from "./queryClient";
import { isSupportView } from "./supportMode";

function requireAccountChanges() {
  if (isSupportView) throw new Error("Support sessions are read-only. Exit support access to make account changes.");
}

export const MIN_PASSWORD_LENGTH = 8;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

export async function signIn(email: string, password: string) {
  requireAccountChanges();
  return signInWithEmailAndPassword(auth, normalizeEmail(email), password);
}

/** Creates the account and records which Terms/Privacy version the member accepted. */
export async function signUp(email: string, password: string) {
  requireAccountChanges();
  const credential = await createUserWithEmailAndPassword(auth, normalizeEmail(email), password);
  await updatePrivateInfo(credential.user.uid, {
    email: credential.user.email ?? normalizeEmail(email),
    termsAcceptedAt: Date.now(),
    termsVersion: legal.termsVersion
  });
  // Paire needs a real inbox: the member confirms it before setting up a profile.
  await resendVerificationEmail().catch(() => undefined);
  return credential;
}

/**
 * Paire's own email (from paire.in, linking to www.paire.in) when the server can
 * send one; otherwise Firebase's built-in email.
 */
async function requestAuthEmail(kind: "verify" | "reset", email?: string, eventQuery?: string): Promise<boolean> {
  try {
    return (await callFunction<{ sent: boolean }>("requestAuthEmail", { kind, email, ...(eventQuery ? {eventQuery} : {}) })).sent;
  } catch (error) {
    // Limits are real answers; anything else (offline server, old backend) falls back.
    if (errorCode(error) === "functions/resource-exhausted") throw error;
    return false;
  }
}

export async function resendVerificationEmail() {
  requireAccountChanges();
  const user = auth.currentUser;
  if (!user) throw new Error("Not signed in");
  let destination: URL | undefined;
  if (typeof window !== "undefined" && window.location) {
    const current = new URL(window.location.href);
    if (/^[A-Za-z0-9]{20}$/.test(current.searchParams.get("event") ?? "")) {
      destination = new URL("/app/",current.origin);
      for (const [key,value] of current.searchParams) if (/^(event|utm_(source|medium|campaign|content|term))$/.test(key)) destination.searchParams.set(key,value);
      try {
        const intent=JSON.parse(sessionStorage.getItem("paire.eventIntent") ?? "null");
        const session=sessionStorage.getItem("paire.preview."+current.searchParams.get("event"));
        if(session) void callFunction("attributeEventVisit",{id:current.searchParams.get("event"),session}).catch(()=>undefined);
        if(intent?.id===current.searchParams.get("event") && intent.deck) {
          destination.searchParams.set("deck",intent.deck);destination.searchParams.set("slot",String(intent.slot));
        }
      } catch { /* The room link still works without storage. */ }
    }
  }
  if (!(await requestAuthEmail("verify",undefined,destination?.search))) {
    if(destination) await sendEmailVerification(user,{url:destination.href});
    else await sendEmailVerification(user);
  }
}

/**
 * "confirmed" once the member has opened the link in the confirmation email.
 * Refreshes the session token (the rules read `email_verified` from it) and asks
 * the server to record it, which unlocks discovery. "throwaway" means a temporary
 * inbox, which Paire doesn't accept even when confirmed.
 */
export async function checkEmailVerified(): Promise<"confirmed" | "pending" | "throwaway"> {
  const user = auth.currentUser;
  if (!user) return "pending";
  await user.reload();
  const current = auth.currentUser;
  if (!current?.emailVerified) return "pending";
  if (isDisposableEmail(current.email)) return "throwaway";
  await current.getIdToken(true);
  // Best effort: the server re-checks on its own when the profile is first saved.
  await callFunction("syncAccountChecks").catch(() => undefined);
  useAuthStore.getState().markEmailVerified();
  return "confirmed";
}

export async function sendPasswordReset(email: string) {
  requireAccountChanges();
  if (!(await requestAuthEmail("reset", normalizeEmail(email)))) await sendPasswordResetEmail(auth, normalizeEmail(email));
}

async function reauthenticate(password: string) {
  const user = auth.currentUser;
  if (!user?.email) throw new Error("Not signed in");
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
}

function clearLocalSession() {
  queryClient.clear();
  useMatchesStore.getState().reset();
  useAuthStore.getState().reset();
}

export async function signOut() {
  if (isSupportView) {
    await callFunction("adminEndSupportSession").catch(() => undefined);
    await firebaseSignOut(auth);
    clearLocalSession();
    return;
  }
  // Best effort: the session's lease expires on its own if this doesn't arrive.
  await stopPresence();
  const uid = auth.currentUser?.uid;
  if (uid) {
    // Stop pushes to this device for the account that is leaving.
    await unregisterPushToken(uid).catch(() => undefined);
  }
  await firebaseSignOut(auth);
  clearLocalSession();
}

const SESSION_GONE = new Set([
  "auth/user-token-expired",
  "auth/user-not-found",
  "auth/invalid-user-token",
  "auth/user-disabled"
]);

/**
 * Test-server builds: checks the saved session once the server is reachable. At
 * startup Firebase may have checked it against an old server address and kept
 * it; if the host has since reset the test data, the account is gone.
 */
export async function revalidateSession() {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) return;
  try {
    await user.reload();
  } catch (error) {
    if (SESSION_GONE.has(errorCode(error) ?? "")) await signOut();
  }
}

/**
 * Permanently deletes the account. The password (or, for Google accounts, a fresh
 * Google sign-in) is checked first so a borrowed, unlocked phone can't be used to
 * wipe someone's account.
 */
export async function deleteAccount(password: string | null) {
  requireAccountChanges();
  if (password === null) await reauthenticateWithGoogle();
  else await reauthenticate(password);
  const uid = auth.currentUser?.uid;
  if (uid) {
    await unregisterPushToken(uid).catch(() => undefined);
  }
  await callFunction("deleteAccount");
  await firebaseSignOut(auth).catch(() => undefined);
  clearLocalSession();
}

export type MutualDeleteAnswer = "accept" | "decline" | "cancel";

/** Password (or a fresh Google sign-in) first, then a new token so the server sees the fresh sign-in time. */
async function confirmIdentity(password: string | null) {
  if (password === null) await reauthenticateWithGoogle();
  else await reauthenticate(password);
  await auth.currentUser?.getIdToken(true);
}

/** Asks the person you matched with to delete both accounts together. Nothing is deleted until they say yes. */
export async function requestMutualDelete(matchId: string, password: string | null) {
  requireAccountChanges();
  await confirmIdentity(password);
  await callFunction("requestMutualDelete", { matchId });
}

/**
 * Answers a "delete together" request. Accepting erases both accounts and signs this device out,
 * so it returns true; saying no or withdrawing your own request returns false.
 */
export async function answerMutualDelete(matchId: string, answer: MutualDeleteAnswer, password: string | null): Promise<boolean> {
  requireAccountChanges();
  if (answer === "accept") {
    await confirmIdentity(password);
    const uid = auth.currentUser?.uid;
    if (uid) await unregisterPushToken(uid).catch(() => undefined);
  }
  const result = await callFunction<{ deleted: boolean }>("answerMutualDelete", { matchId, action: answer }, 120_000);
  if (result.deleted) {
    await firebaseSignOut(auth).catch(() => undefined);
    clearLocalSession();
  }
  return result.deleted;
}
