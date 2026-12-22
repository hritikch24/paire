import { deleteDoc, doc, getDoc, setDoc } from "@firebase/firestore/dist/index.cjs.js";
import { db } from "./firebase";
import { isSupportView } from "./supportMode";
import { isE164 } from "../utils/phone";

/** users/{uid}/private/phone: the member's optional mobile number. Owner-only; never verified, never shown to anyone. */
export type StoredPhone = { e164: string; country: string };

const phoneRef = (uid: string) => doc(db, "users", uid, "private", "phone");

/** The saved number, or null when there is none (or it can't be read, e.g. in a support session). */
export async function loadPhone(uid: string): Promise<StoredPhone | null> {
  if (isSupportView) return null;
  try {
    const snapshot = await getDoc(phoneRef(uid));
    const data = snapshot.exists() ? snapshot.data() : null;
    return data && typeof data.e164 === "string" && isE164(data.e164) ? { e164: data.e164, country: String(data.country ?? "") } : null;
  } catch {
    return null;
  }
}

/** Adds or replaces the number. `e164` comes from parsePhone; nothing here is logged. */
export async function savePhone(uid: string, phone: StoredPhone): Promise<void> {
  if (isSupportView) throw new Error("Support sessions are read-only.");
  if (!isE164(phone.e164)) throw new Error("That number isn't valid.");
  // Whole document, no merge: the rules want exactly these fields, and a number is never "verified".
  await setDoc(phoneRef(uid), { e164: phone.e164, country: phone.country, verified: false, updatedAt: Date.now() });
}

export async function removePhone(uid: string): Promise<void> {
  if (isSupportView) throw new Error("Support sessions are read-only.");
  await deleteDoc(phoneRef(uid));
}
