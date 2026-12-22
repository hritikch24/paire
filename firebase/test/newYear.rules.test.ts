import { assertFails, initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";
import fs from "fs";
import path from "path";

// Stranger Meet: New Year edition keeps each member's city and plans in newYearIntroMembers/{uid}. Like the
// other introduction pools it is written only by the Cloud Function (Admin SDK) and is not readable by anyone,
// including the member it describes: the app learns its own state through the discoveryIntroduction callable.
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
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await context.firestore().doc("newYearIntroMembers/alice").set({ bucket: "newyear-2026|Mumbai", city: "Mumbai", picks: ["dinner"], edition: "newyear-2026", until: Date.now() + 1000 });
  });
});

const dbFor = (uid: string) => testEnv.authenticatedContext(uid, { email_verified: true }).firestore();
const signedOut = () => testEnv.unauthenticatedContext().firestore();

describe("newYearIntroMembers is server-only", () => {
  test("nobody can read a plan: not the member, not another member, not a signed-out visitor", async () => {
    await assertFails(dbFor("alice").doc("newYearIntroMembers/alice").get());
    await assertFails(dbFor("bob").doc("newYearIntroMembers/alice").get());
    await assertFails(signedOut().doc("newYearIntroMembers/alice").get());
  });

  test("nobody can list the pool or query it by city", async () => {
    await assertFails(dbFor("alice").collection("newYearIntroMembers").get());
    await assertFails(dbFor("alice").collection("newYearIntroMembers").where("bucket", "==", "newyear-2026|Mumbai").get());
  });

  test("a client cannot create, edit or delete a plan, so nobody can enter the pool without the server's checks", async () => {
    await assertFails(dbFor("bob").doc("newYearIntroMembers/bob").set({ bucket: "newyear-2026|Mumbai", city: "Mumbai", picks: ["party"], edition: "newyear-2026", until: Date.now() + 1000 }));
    await assertFails(dbFor("alice").doc("newYearIntroMembers/alice").update({ picks: ["countdown"] }));
    await assertFails(dbFor("alice").doc("newYearIntroMembers/alice").delete());
    await assertFails(dbFor("bob").doc("newYearIntroMembers/alice").delete());
  });
});
