import { DocumentSnapshot, FieldValue, Query, Timestamp } from "firebase-admin/firestore";
import { HttpsError, onCall, onRequest } from "firebase-functions/v2/https";
import { adminAuth, db } from "./admin";
import { REGION } from "./config";
import { DUET_EVENTS, deviceKey, istDay, isBot, METRICS_SHARDS, PAGE_APP_OPENED, pageKey, sourceKey, TOOL_EVENTS, toolEvent } from "./lib/metrics";
import { readRevenueMetrics } from "./revenue";
import { checkoutFunnel, cityDensity, firstReciprocalAt, isAutomated, medianHours, MIN_COHORT, OrderRow, retention, share, Thread, weeklyReciprocal } from "./lib/growthMetrics";

/**
 * Page views from www.paire.in (sent through the site's own /v/ address). Counts
 * only: one sharded daily document gets +1 for the page, source and device.
 */
export const trackVisit = onRequest({ region: REGION, maxInstances: 10, memory: "256MiB" }, async (request, response) => {
  response.set("Cache-Control", "no-store");
  if (request.method !== "POST") { response.sendStatus(405); return; }
  const userAgent = request.get("user-agent");
  let body: Record<string, unknown> = {};
  try {
    const raw = typeof request.body === "string" ? request.body : request.rawBody?.toString("utf8") ?? "";
    if (raw.length > 2000) { response.sendStatus(413); return; }
    body = typeof request.body === "object" && request.body && !Buffer.isBuffer(request.body) ? request.body : JSON.parse(raw || "{}");
  } catch { response.sendStatus(400); return; }
  if (isBot(userAgent)) { response.sendStatus(204); return; }
  const day = istDay();
  const page = pageKey(body.p);
  const source = sourceKey({ utm: body.s, referrer: body.r, fbclid: body.f, gclid: body.g });
  const shard = Math.floor(Math.random() * METRICS_SHARDS);
  if (body.e !== undefined) {
    if (page === "date-duet" && (DUET_EVENTS as readonly unknown[]).includes(body.e)) {
      await db.doc(`metricsDays/${day}_${shard}`).set({ day, dateDuet: { [String(body.e)]: FieldValue.increment(1) } }, { merge: true });
      response.sendStatus(204); return;
    }
    const event = toolEvent(page, body.e);
    if (!event) { response.sendStatus(400); return; }
    await db.doc(`metricsDays/${day}_${shard}`).set({ day, tools: { [page]: { [event]: FieldValue.increment(1) } } }, { merge: true });
    response.sendStatus(204); return;
  }
  const firstToday = body.n === 1;
  await db.doc(`metricsDays/${day}_${shard}`).set({
    day,
    views: FieldValue.increment(1),
    ...(firstToday ? { visitors: FieldValue.increment(1) } : {}),
    pages: { [page]: FieldValue.increment(1) },
    ...(firstToday ? { sources: { [source]: FieldValue.increment(1) }, devices: { [deviceKey(userAgent as string)]: FieldValue.increment(1) } } : {})
  }, { merge: true });
  response.sendStatus(204);
});

type Counts = Record<string, number>;
const addInto = (target: Counts, source: unknown) => {
  if (!source || typeof source !== "object") return;
  for (const [key, value] of Object.entries(source as Counts)) if (typeof value === "number") target[key] = (target[key] ?? 0) + value;
};
const top = (counts: Counts, limit = 10) => Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name, count]) => ({ name, count }));
const count = async (query: Query) => (await query.count().get()).data().count;

/**
 * The open dashboard at www.paire.in/metrics?key=admin. No sign-in (owner's
 * call). Totals, plus first names of the newest sign-ups and logins; never
 * emails or ids. Answers are reused for a minute so
 * repeated loads don't re-read every account.
 */
let cached: { at: number; value: Promise<Record<string, unknown>> } | undefined;
export const getMetrics = onCall({ region: REGION, memory: "512MiB", timeoutSeconds: 60, maxInstances: 2 }, async (request) => {
  if ((request.data as { key?: unknown } | null)?.key !== "admin") throw new HttpsError("not-found", "Not found.");
  if (!cached || Date.now() - cached.at > 60_000) {
    const value = buildMetrics();
    cached = { at: Date.now(), value };
    value.catch(() => { if (cached?.value === value) cached = undefined; });
  }
  return cached.value;
});

async function buildMetrics(): Promise<Record<string, unknown>> {
  const now = Date.now();
  const days = Array.from({ length: 30 }, (_, i) => istDay(now - (29 - i) * 86_400_000));
  const dayMs = 86_400_000;

  // Visits
  const visitDocs = await db.collection("metricsDays").where("day", ">=", days[0]).get();
  const daily = Object.fromEntries(days.map((day) => [day, { views: 0, visitors: 0, signups: 0 }]));
  const pages: Counts = {}, sources: Counts = {}, devices: Counts = {}, dateDuet: Counts = Object.fromEntries(DUET_EVENTS.map(event => [event, 0]));
  const tools: Record<string, Counts> = Object.fromEntries(Object.entries(TOOL_EVENTS).map(([page, events]) => [page, Object.fromEntries(events.map((event) => [event, 0]))]));
  const pageAppOpens: Counts = {};
  for (const doc of visitDocs.docs) {
    const row = daily[doc.get("day")];
    if (!row) continue;
    row.views += doc.get("views") ?? 0;
    row.visitors += doc.get("visitors") ?? 0;
    if (doc.get("day") >= days[23]) {
      addInto(dateDuet, doc.get("dateDuet"));
      const toolCounts = doc.get("tools");
      if (toolCounts && typeof toolCounts === "object") for (const page of Object.keys(tools)) addInto(tools[page], (toolCounts as Record<string, unknown>)[page]);
      if (toolCounts && typeof toolCounts === "object") {
        for (const [page, events] of Object.entries(toolCounts as Record<string, unknown>)) {
          const count = events && typeof events === "object" ? (events as Counts)[PAGE_APP_OPENED] : undefined;
          if (typeof count === "number") pageAppOpens[page] = (pageAppOpens[page] ?? 0) + count;
        }
      }
    }
    addInto(pages, doc.get("pages")); addInto(sources, doc.get("sources")); addInto(devices, doc.get("devices"));
  }

  // Accounts (Firebase Auth), without the shared test accounts
  const testUids = new Set((await db.collection("moderation").where("cohort", "==", "test").get()).docs.map((doc) => doc.id));
  const excludedReturnUids = new Set(testUids);
  const returning = { signIns24h: 0, signIns7d: 0, active24h: 0, active7d: 0 };
  const accounts = { total: 0, google: 0, email: 0, emailConfirmed: 0, signedInToday: 0, signedIn7d: 0, new7d: 0 };
  type Person = { uid: string; at: number; via: "Google" | "Email"; authName?: string };
  const joined = new Map<string, number>();
  const newPeople: Person[] = [], seenPeople: Person[] = [];
  let pageToken: string | undefined;
  let pagesRead = 0;
  do {
    const batch = await adminAuth().listUsers(1000, pageToken);
    for (const user of batch.users) {
      if (testUids.has(user.uid) || user.uid.startsWith("support_")) continue;
      accounts.total++;
      if (user.providerData.some((provider) => provider.providerId === "google.com")) accounts.google++;
      else accounts.email++;
      if (user.emailVerified) accounts.emailConfirmed++;
      const created = Date.parse(user.metadata.creationTime);
      const seen = Date.parse(user.metadata.lastRefreshTime || user.metadata.lastSignInTime || "");
      if (user.customClaims?.moderator === true || user.disabled) excludedReturnUids.add(user.uid);
      const signedIn = Date.parse(user.metadata.lastSignInTime || "");
      if (!excludedReturnUids.has(user.uid) && signedIn - created >= dayMs) {
        if (signedIn <= now && now - signedIn < dayMs) returning.signIns24h++;
        if (signedIn <= now && now - signedIn < 7 * dayMs) returning.signIns7d++;
      }
      const person = { uid: user.uid, via: user.providerData.some((provider) => provider.providerId === "google.com") ? "Google" as const : "Email" as const, authName: user.displayName };
      if (now - created < 7 * dayMs) newPeople.push({ ...person, at: created });
      if (now - created < 30 * dayMs && !excludedReturnUids.has(user.uid)) joined.set(user.uid, created);
      if (now - seen < dayMs) seenPeople.push({ ...person, at: seen });
      if (now - seen < dayMs) accounts.signedInToday++;
      if (now - seen < 7 * dayMs) accounts.signedIn7d++;
      if (now - created < 7 * dayMs) accounts.new7d++;
      const row = daily[istDay(created)];
      if (row) row.signups++;
    }
    pageToken = batch.pageToken;
  } while (pageToken && ++pagesRead < 50);

  // Newest sign-ups and recent logins, by first name (as members see it in the app)
  newPeople.sort((a, b) => b.at - a.at).splice(30);
  seenPeople.sort((a, b) => b.at - a.at).splice(30);
  const listed = [...new Set([...newPeople, ...seenPeople].map((person) => person.uid))];
  const profileOf = new Map(listed.length ? (await db.getAll(...listed.map((uid) => db.doc(`users/${uid}`)))).map((doc) => [doc.id, doc]) : []);
  const firstName = (name: unknown) => (typeof name === "string" ? name.trim().split(/\s+/)[0] : "") || "";
  const describe = (person: Person) => {
    const profile = profileOf.get(person.uid);
    const has = profile?.exists === true;
    return {
      name: firstName(has ? profile.get("displayName") : "") || firstName(person.authName) || "No name yet",
      gender: has ? (profile.get("gender") ?? null) : null,
      city: has ? (profile.get("city") ?? null) : null,
      profile: has && profile.get("onboardingComplete") === true,
      via: person.via,
      at: person.at
    };
  };

  // Profiles and activity (Firestore counts), minus test accounts
  const users = db.collection("users");
  const testDocs = testUids.size ? (await db.getAll(...[...testUids].map((uid) => users.doc(uid)))).filter((doc) => doc.exists) : [];
  const testCount = (predicate: (doc: DocumentSnapshot) => boolean) => testDocs.filter(predicate).length;
  const since = (ms: number) => now - ms;
  const [profiles, women, men, active24h, active7d, verified] = await Promise.all([
    count(users),
    count(users.where("gender", "==", "woman")),
    count(users.where("gender", "==", "man")),
    count(users.where("lastActiveAt", ">=", since(dayMs))),
    count(users.where("lastActiveAt", ">=", since(7 * dayMs))),
    count(db.collection("moderation").where("verification.status", "==", "verified"))
  ]);
  const activeMembers = await users.where("lastActiveAt", ">=", since(7 * dayMs)).select("createdAt", "lastActiveAt").get();
  for (const doc of activeMembers.docs) {
    if (excludedReturnUids.has(doc.id) || doc.id.startsWith("support_")) continue;
    const active = Number(doc.get("lastActiveAt"));
    const created = Number(doc.get("createdAt"));
    if (active <= now && active - created >= dayMs) {
      returning.active7d++;
      if (now - active < dayMs) returning.active24h++;
    }
  }
  const revenue = await readRevenueMetrics(now, testUids);
  const growth = await growthFor(now, excludedReturnUids, joined);
  const [matches, matches24h, messages, swipes] = await Promise.all([
    count(db.collection("matches")),
    count(db.collection("matches").where("createdAt", ">=", Timestamp.fromMillis(since(dayMs)))),
    count(db.collectionGroup("messages")),
    count(db.collectionGroup("outgoing"))
  ]);
  const [pushBrowsers, reminderDays] = await Promise.all([
    count(db.collection("webPushSubscriptions")),
    db.collection("notificationStats").where("__name__", ">=", days[23]).get()
  ]);
  const notifications = { browsers: pushBrowsers, attempts7d: 0, acceptedMembers7d: 0, acceptedPushes7d: 0, opens7d: 0 };
  for (const doc of reminderDays.docs) {
    notifications.attempts7d += Number(doc.get("attempts")) || 0;
    notifications.acceptedMembers7d += Number(doc.get("acceptedMembers")) || 0;
    notifications.acceptedPushes7d += Number(doc.get("acceptedPushes")) || 0;
    notifications.opens7d += Number(doc.get("opens")) || 0;
  }

  return {
    generatedAt: now,
    visits: {
      today: daily[days[29]],
      last7: days.slice(23).reduce((sum, day) => ({ views: sum.views + daily[day].views, visitors: sum.visitors + daily[day].visitors }), { views: 0, visitors: 0 }),
      daily: days.map((day) => ({ day, ...daily[day] })),
      pages: top(pages, 25), sources: top(sources), devices: top(devices)
    },
    accounts,
    returning,
    notifications,
    dateDuet,
    tools,
    pageAppOpens: top(pageAppOpens, 25),
    people: { newSignups: newPeople.map(describe), recentLogins: seenPeople.map(describe) },
    profiles: {
      total: profiles - testDocs.length,
      women: women - testCount((doc) => doc.get("gender") === "woman"),
      men: men - testCount((doc) => doc.get("gender") === "man"),
      active24h: active24h - testCount((doc) => doc.get("lastActiveAt") >= since(dayMs)),
      active7d: active7d - testCount((doc) => doc.get("lastActiveAt") >= since(7 * dayMs)),
      verified
    },
    activity: { matches, matches24h, messages, swipes },
    ...revenue,
    growth,
    testAccounts: testUids.size
  };
}

/**
 * Growth aggregates (north star, active members, funnel, retention, timing, city
 * density, safety). Counts and timestamps only: message reads are projected to
 * senderId and createdAt, so no message text reaches this code. Rates and medians
 * need MIN_COHORT people. Test, support, moderator, disabled and the two outreach
 * accounts are left out. Reused for 15 minutes to keep Firestore reads low.
 */
let growthCache: { at: number; value: Promise<Record<string, unknown>> } | undefined;
function growthFor(now: number, excluded: ReadonlySet<string>, joined: Map<string, number>): Promise<Record<string, unknown>> {
  if (!growthCache || now - growthCache.at > 15 * 60_000) {
    const value = readGrowth(now, excluded, joined).catch((error) => {
      if (growthCache?.value === value) growthCache = undefined;
      console.error("growth metrics failed", error instanceof Error ? error.message : "unknown");
      return { error: "unavailable" } as Record<string, unknown>;
    });
    growthCache = { at: now, value };
  }
  return growthCache.value;
}

async function readGrowth(now: number, excluded: ReadonlySet<string>, joined: Map<string, number>): Promise<Record<string, unknown>> {
  const DAY = 86_400_000;
  const skip = (uid: string) => excluded.has(uid) || uid.startsWith("support_") || isAutomated(uid);
  const users = db.collection("users");
  const [activeSnap, recentSnap, matchSnap, liveSnap, reports7d, reports30d] = await Promise.all([
    users.where("lastActiveAt", ">=", now - 30 * DAY).select("lastActiveAt", "city").get(),
    users.where("createdAt", ">=", now - 60 * DAY).select("createdAt", "lastActiveAt", "onboardingComplete").get(),
    db.collection("matches").where("createdAt", ">=", Timestamp.fromMillis(now - 30 * DAY)).select("participants", "createdAt").get(),
    db.collection("matches").where("lastActivityAt", ">=", Timestamp.fromMillis(now - 7 * DAY)).select("participants").limit(400).get(),
    count(db.collection("reports").where("createdAt", ">=", Timestamp.fromMillis(now - 7 * DAY))),
    count(db.collection("reports").where("createdAt", ">=", Timestamp.fromMillis(now - 30 * DAY)))
  ]);

  // Active members and their self-declared cities
  const active = activeSnap.docs.filter((doc) => !skip(doc.id));
  const lastActive = (doc: DocumentSnapshot) => Number(doc.get("lastActiveAt")) || 0;
  const dau = active.filter((doc) => lastActive(doc) >= now - DAY).length;
  const wau = active.filter((doc) => lastActive(doc) >= now - 7 * DAY).length;

  // Sign-up funnel (last 30 days) and retention (members who joined 2-60 days ago)
  const recent = recentSnap.docs.filter((doc) => !skip(doc.id)).map((doc) => ({ uid: doc.id, createdAt: Number(doc.get("createdAt")) || 0, lastActiveAt: Number(doc.get("lastActiveAt")) || 0, complete: doc.get("onboardingComplete") === true }));
  const started30 = recent.filter((m) => m.createdAt >= now - 30 * DAY);
  const completed30 = started30.filter((m) => m.complete).length;
  const accounts30 = joined.size;

  // Matches between real members (no automated or test accounts)
  const millis = (value: unknown) => (value instanceof Timestamp ? value.toMillis() : Number(value) || 0);
  const human = matchSnap.docs.map((doc) => ({ id: doc.id, participants: (doc.get("participants") as string[] | undefined) ?? [], at: millis(doc.get("createdAt")) })).filter((m) => m.participants.length >= 2 && !m.participants.some(skip));
  const firstMatch = new Map<string, number>();
  for (const m of human) for (const uid of m.participants) if (joined.has(uid)) firstMatch.set(uid, Math.min(firstMatch.get(uid) ?? Infinity, m.at));
  const toFirstMatch = [...firstMatch].map(([uid, at]) => at - (joined.get(uid) as number));

  // When new members' conversations became two-way (first 12 messages, sender and time only)
  const newMemberMatches = human.filter((m) => m.participants.some((uid) => joined.has(uid))).slice(0, 300);
  const firstReciprocal = new Map<string, number>(), firstMessage = new Map<string, number>();
  await Promise.all(newMemberMatches.map(async (m) => {
    const snap = await db.collection(`matches/${m.id}/messages`).orderBy("createdAt").limit(12).select("senderId", "createdAt").get();
    const sent = snap.docs.map((doc) => ({ senderId: String(doc.get("senderId")), at: millis(doc.get("createdAt")) }));
    for (const message of sent) if (joined.has(message.senderId)) firstMessage.set(message.senderId, Math.min(firstMessage.get(message.senderId) ?? Infinity, message.at));
    const at = firstReciprocalAt(sent);
    if (at !== null) for (const uid of m.participants) if (joined.has(uid)) firstReciprocal.set(uid, Math.min(firstReciprocal.get(uid) ?? Infinity, at));
  }));
  const toFirstReciprocal = [...firstReciprocal].map(([uid, at]) => at - (joined.get(uid) as number));
  const toFirstMessage = [...firstMessage].map(([uid, at]) => at - (joined.get(uid) as number));

  // North star: weekly members in two-way human conversations (who wrote, never what)
  const threads: Thread[] = [];
  let humanThreads = 0;
  await Promise.all(liveSnap.docs.map(async (doc) => {
    const participants = (doc.get("participants") as string[] | undefined) ?? [];
    if (participants.length < 2 || participants.some(skip)) return;
    humanThreads++;
    const messages = db.collection(`matches/${doc.id}/messages`);
    const week = await messages.where("createdAt", ">=", Timestamp.fromMillis(now - 7 * DAY)).select("senderId").limit(300).get();
    const recentSenders = [...new Set(week.docs.map((m) => String(m.get("senderId"))))];
    if (!recentSenders.length) return;
    const everSenders = [...recentSenders];
    for (const uid of participants) {
      if (everSenders.includes(uid)) continue;
      if (await count(messages.where("senderId", "==", uid).limit(1))) everSenders.push(uid);
    }
    threads.push({ participants, recentSenders, everSenders });
  }));
  const northStar = weeklyReciprocal(threads, skip);

  // New members who liked and who wrote a note with a like. Count queries only:
  // a note's text is never read. Checked in groups of 40 to keep requests modest.
  const newMembers = [...joined.keys()].filter((uid) => !skip(uid)).slice(0, 600);
  let liked = 0, noted = 0;
  for (let i = 0; i < newMembers.length; i += 40) {
    const results = await Promise.all(newMembers.slice(i, i + 40).map(async (uid) => {
      const outgoing = db.collection(`swipes/${uid}/outgoing`);
      const likes = await count(outgoing.where("type", "in", ["like", "super"]).limit(1));
      // A note only travels with a like, so members who never liked are not checked again.
      return [likes, likes ? await count(outgoing.where("note", ">", "").limit(1)) : 0];
    }));
    for (const [likes, notes] of results) { if (likes) liked++; if (notes) noted++; }
  }

  // Checkouts opened and paid (existing order records; uid, time, mode and status only)
  const orderSources = [["razorpayOrders", "razorpay"], ["upiUnlockOrders", "upi"], ["ccavenueOrders", "ccavenue"], ["chatUnlockOrders", "razorpay-chat"]] as const;
  const orderSnaps = await Promise.all(orderSources.map(([name]) => db.collection(name).select("uid", "createdAt", "mode", "status").get()));
  const checkout = checkoutFunnel(orderSnaps.flatMap((snap, i) => snap.docs.map((doc) => ({ ...(doc.data() as OrderRow), source: orderSources[i][1] }))), now - 30 * DAY, skip);

  return {
    minCohort: MIN_COHORT,
    northStar: { ...northStar, activeThreads: liveSnap.size, humanThreads, messagedThreads: threads.length, oneWayThreads: threads.length - northStar.conversations, capped: liveSnap.size >= 400 },
    active: { dau, wau, mau: active.length },
    funnel30: {
      accounts: accounts30,
      profilesStarted: started30.length,
      profilesCompleted: completed30,
      startRate: share(started30.length, accounts30),
      completionRate: share(completed30, started30.length),
      checkedMembers: newMembers.length,
      sentLike: liked,
      sentNote: noted,
      likeRate: share(liked, newMembers.length),
      noteRate: share(noted, newMembers.length),
      matched: firstMatch.size,
      messaged: firstMessage.size,
      twoWay: firstReciprocal.size
    },
    checkout30: checkout,
    retention: { d1: retention(recent, now, 1), d7: retention(recent, now, 7), d30: retention(recent, now, 30) },
    matches: { human30d: human.length, human7d: human.filter((m) => m.at >= now - 7 * DAY).length },
    timing: { firstMatch: medianHours(toFirstMatch), firstMessage: medianHours(toFirstMessage), firstReciprocal: medianHours(toFirstReciprocal), checkedMatches: newMemberMatches.length },
    cities: cityDensity(active.map((doc) => doc.get("city"))),
    safety: { reports7d, reports30d }
  };
}
