import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment
} from "@firebase/rules-unit-testing";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import fs from "fs";
import path from "path";

// The optional mobile number lives in users/{uid}/private/phone: readable and writable by its owner
// only. Not the public profile, not discovery, not a match, not even a support session.
const projectId = "demo-muse";
let testEnv: RulesTestEnvironment;

function emulator(variable: string, fallback: string) {
  const [host, port] = (process.env[variable] || fallback).split(":");
  return { host, port: Number(port) };
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: {
      rules: fs.readFileSync(path.join(__dirname, "../rules/firestore.rules"), "utf8"),
      ...emulator("FIRESTORE_EMULATOR_HOST", "127.0.0.1:8080")
    }
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await seed({ "runtime/trust": { requireVerification: false } });
});

const dbFor = (uid: string) => testEnv.authenticatedContext(uid, { email_verified: true }).firestore();
const unconfirmedDbFor = (uid: string) => testEnv.authenticatedContext(uid, { email_verified: false }).firestore();
const signedOut = () => testEnv.unauthenticatedContext().firestore();

async function seed(writes: Record<string, Record<string, unknown>>) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const [docPath, data] of Object.entries(writes)) await db.doc(docPath).set(data);
  });
}

function profile(uid: string, overrides: Record<string, unknown> = {}) {
  return {
    uid,
    displayName: "Alexa",
    age: 28,
    gender: "woman",
    pronouns: "she/her",
    city: "Mumbai",
    bio: "Ceramics and jazz.",
    photoUrls: ["https://example.com/a.jpg"],
    interests: ["canvas"],
    intentions: ["long-term"],
    vibes: ["cozy"],
    quickAnswers: [],
    isDiscoverable: true,
    onboardingComplete: true,
    safetyConfirmed: true,
    createdAt: 1,
    updatedAt: 1,
    lastActiveAt: 1,
    ...overrides
  };
}

const phone = (overrides: Record<string, unknown> = {}) => ({ e164: "+919876543210", country: "IN", verified: false, updatedAt: 1, ...overrides });
const phonePath = "users/alexa/private/phone";

async function seedAlexa() {
  await seed({
    "users/alexa": profile("alexa"),
    "users/jules": profile("jules", { displayName: "Jules" }),
    "matches/alexa_jules": {
      id: "alexa_jules",
      participants: ["alexa", "jules"],
      active: true,
      createdAt: firebase.firestore.Timestamp.fromMillis(1),
      lastActivityAt: firebase.firestore.Timestamp.fromMillis(1),
      profiles: {},
      lastMessage: null,
      unread: { alexa: 0, jules: 0 },
      lastReadAt: {}
    },
    "users/alexa/private/info": { email: "alexa@example.com" },
    [phonePath]: phone()
  });
}

describe("optional mobile number: the member", () => {
  test("can add, read, change and remove their own number", async () => {
    const alexa = dbFor("alexa");
    await assertSucceeds(alexa.doc(phonePath).set(phone()));
    expect((await assertSucceeds(alexa.doc(phonePath).get())).data()).toEqual(phone());
    await assertSucceeds(alexa.doc(phonePath).set(phone({ e164: "+14155550132", country: "US", updatedAt: 2 })));
    expect((await alexa.doc(phonePath).get()).get("e164")).toBe("+14155550132");
    await assertSucceeds(alexa.doc(phonePath).delete());
    expect((await alexa.doc(phonePath).get()).exists).toBe(false);
  });

  test("can add one before their email is confirmed (it never blocks sign-up)", async () => {
    await assertSucceeds(unconfirmedDbFor("alexa").doc(phonePath).set(phone()));
  });
});

describe("optional mobile number: everyone else is denied", () => {
  test("reads: other members, an active match, signed-out visitors", async () => {
    await seedAlexa();
    await assertSucceeds(dbFor("jules").doc("users/alexa").get()); // the match sees the public profile...
    await assertFails(dbFor("jules").doc(phonePath).get()); // ...never the number
    await assertFails(dbFor("stranger").doc(phonePath).get());
    await assertFails(unconfirmedDbFor("stranger").doc(phonePath).get());
    await assertFails(signedOut().doc(phonePath).get());
  });

  test("lists: the private folder, a collection group, or a search for the number", async () => {
    await seedAlexa();
    for (const db of [dbFor("jules"), dbFor("stranger"), signedOut()]) {
      await assertFails(db.collection("users/alexa/private").get());
      await assertFails(db.collectionGroup("private").get());
      await assertFails(db.collectionGroup("private").where("e164", "==", "+919876543210").get());
    }
  });

  test("writes: set, update and delete", async () => {
    await seedAlexa();
    for (const db of [dbFor("jules"), dbFor("stranger"), signedOut()]) {
      await assertFails(db.doc(phonePath).set(phone({ e164: "+919999999990" })));
      await assertFails(db.doc(phonePath).update({ e164: "+919999999990" }));
      await assertFails(db.doc(phonePath).delete());
    }
    let stored: Record<string, unknown> | undefined;
    await testEnv.withSecurityRulesDisabled(async (context) => {
      stored = (await context.firestore().doc(phonePath).get()).data();
    });
    expect(stored).toEqual(phone());
  });

  test("a support session can't read, list, change or delete it, though it still reads the other private data", async () => {
    await seedAlexa();
    const expiresAt = Date.now() + 10 * 60_000;
    await seed({
      "supportOperators/owner": { enabled: true },
      "supportSessions/session1": { actorUid: "owner", targetUid: "alexa", supportUid: "support_session1", expiresAt, endedAt: null }
    });
    const support = testEnv
      .authenticatedContext("support_session1", { supportSession: "session1", supportTarget: "alexa", supportExpiresAt: expiresAt })
      .firestore();
    await assertSucceeds(support.doc("users/alexa/private/info").get()); // the session itself works
    await assertFails(support.doc(phonePath).get());
    await assertFails(support.collection("users/alexa/private").get());
    await assertFails(support.collectionGroup("private").get());
    await assertFails(support.doc(phonePath).set(phone({ e164: "+919999999990" })));
    await assertFails(support.doc(phonePath).delete());
  });
});

describe("optional mobile number: kept out of every shared place", () => {
  test("not on the public profile, discovery entry, or other private documents", async () => {
    await seedAlexa();
    const alexa = dbFor("alexa");
    await assertFails(alexa.doc("users/alexa").update({ phone: "+919876543210" }));
    await assertFails(alexa.doc("users/alexa").update({ mobile: "+919876543210" }));
    await assertFails(alexa.doc("users/alexa").set(profile("alexa", { phone: "+919876543210" })));
    await assertFails(alexa.doc("discovery/alexa").get());
    await assertFails(alexa.doc("discovery/alexa").set({ phone: "+919876543210" }));
    await assertFails(alexa.doc("users/alexa/private/info").set({ email: "alexa@example.com", phone: "+919876543210" }));
    await assertFails(alexa.doc("users/alexa/private/settings").set({ showMe: ["man"], phone: "+919876543210" }));
  });

  test("no other private document names are open for it", async () => {
    await assertFails(dbFor("alexa").doc("users/alexa/private/phone2").set(phone()));
    await assertFails(dbFor("alexa").doc("users/alexa/private/contact").set(phone()));
  });
});

describe("optional mobile number: shape is enforced", () => {
  test.each<[string, Record<string, unknown>]>([
    ["no plus", { e164: "919876543210" }],
    ["spaces", { e164: "+91 98765 43210" }],
    ["leading zero after plus", { e164: "+0123456789" }],
    ["too short", { e164: "+123456" }],
    ["too long", { e164: "+1234567890123456" }],
    ["letters", { e164: "+9198765abcde" }],
    ["not a string", { e164: 919876543210 }],
    ["country in lower case", { country: "in" }],
    ["country too long", { country: "IND" }],
    ["claims to be verified", { verified: true }],
    ["verified as text", { verified: "false" }],
    ["updatedAt as text", { updatedAt: "now" }],
    ["extra field", { note: "call after 6" }]
  ])("rejects: %s", async (_name, overrides) => {
    await assertFails(dbFor("alexa").doc(phonePath).set(phone(overrides)));
  });

  test.each(["e164", "country", "verified", "updatedAt"])("rejects a document without %s", async (field) => {
    const data: Record<string, unknown> = phone();
    delete data[field];
    await assertFails(dbFor("alexa").doc(phonePath).set(data));
  });

  test("accepts the shortest and longest E.164 numbers", async () => {
    await assertSucceeds(dbFor("alexa").doc(phonePath).set(phone({ e164: "+1234567" })));
    await assertSucceeds(dbFor("alexa").doc(phonePath).set(phone({ e164: "+123456789012345" })));
  });
});
