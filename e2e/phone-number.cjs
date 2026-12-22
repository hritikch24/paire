/**
 * Optional mobile number, browser app: skip, add during sign-up, then add / edit / remove in Settings.
 * Emulator only (isolated demo-muse) and fictional members. Run like the other e2e/*.cjs web scripts:
 *   MUSE_WEB_QA=demo-muse node e2e/phone-number.cjs
 */
const { chromium } = require(process.env.MUSE_PLAYWRIGHT_MODULE || 'playwright');
const { createRequire } = require('node:module'), { resolve } = require('node:path'), assert = require('node:assert/strict');
const root = resolve(__dirname, '..'), appUrl = process.env.MUSE_WEB_APP_URL || 'http://localhost:8082/app/';
if (process.env.MUSE_WEB_QA !== 'demo-muse' || !['localhost', '127.0.0.1'].includes(new URL(appUrl).hostname)) throw Error('Requires isolated demo-muse and loopback app.');
Object.assign(process.env, { GCLOUD_PROJECT: 'demo-muse', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' });
const backend = createRequire(resolve(root, 'firebase/functions/package.json')); backend('firebase-admin/app').initializeApp({ projectId: 'demo-muse' });
const auth = backend('firebase-admin/auth').getAuth(), db = backend('firebase-admin/firestore').getFirestore();
const password = 'Password123!', member = 'qa_phone_member', skipper = 'qa_phone_skip', adder = 'qa_phone_add';
const phoneDoc = (uid) => db.doc(`users/${uid}/private/phone`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(check, what, ms = 15000) { const start = Date.now(); for (;;) { const v = await check(); if (v) return v; if (Date.now() - start > ms) throw Error('Timed out: ' + what); await sleep(200); } }

async function account(uid) {
  const email = `${uid}@example.com`;
  try { await auth.getUser(uid); await auth.updateUser(uid, { email, password, emailVerified: true, disabled: false }); } catch (e) { if (e.code !== 'auth/user-not-found') throw e; await auth.createUser({ uid, email, password, emailVerified: true }); }
  await phoneDoc(uid).delete();
}
async function seedMember() {
  await db.doc('runtime/trust').set({ requireVerification: false }, { merge: true });
  await account(member); const now = Date.now();
  await db.doc(`users/${member}`).set({ uid: member, displayName: 'Phone QA', gender: 'woman', age: 28, photoUrls: [], city: 'Mumbai', bio: 'Fictional phone-number QA.', interests: ['canvas'], intentions: ['long-term'], languages: ['hindi'], vibes: ['cozy'], quickAnswers: [], isDiscoverable: true, onboardingComplete: true, safetyConfirmed: true, createdAt: now, updatedAt: now, lastActiveAt: now });
  await db.doc(`users/${member}/private/settings`).set({ showMe: ['man'], ageMin: 25, ageMax: 40, locationEnabled: false, notifications: { matches: false, messages: false, reminders: false }, updatedAt: now });
  await db.doc(`users/${member}/private/info`).set({ email: `${member}@example.com`, birthDate: `${new Date().getFullYear() - 28}-01-15` });
  await db.doc(`moderation/${member}`).set({ emailVerified: true, status: 'ok', cohort: 'test' });
  // Brand-new accounts: confirmed email, no profile yet, so the app opens on the sign-up steps.
  for (const uid of [skipper, adder]) { await account(uid); await db.recursiveDelete(db.doc(`users/${uid}`)); }
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
async function signIn(page, uid) {
  await page.goto(appUrl); await page.getByTestId('welcome-sign-in').click();
  await page.getByTestId('signin-email').fill(`${uid}@example.com`); await page.getByTestId('signin-password').fill(password); await page.getByTestId('signin-submit').click();
}
async function basics(page) {
  await page.getByTestId('basics-name').fill('Phone QA'); await page.getByTestId('basics-birthday').fill('24032001');
  await page.getByTestId('gender-woman').click(); await page.getByTestId('showme-men').click(); await page.getByTestId('basics-continue').click();
}
async function checkField(page) {
  const input = page.getByTestId('phone-number');
  assert.equal(await input.getAttribute('type'), 'tel'); assert.equal(await input.getAttribute('inputmode'), 'tel'); assert.equal(await input.getAttribute('autocomplete'), 'tel');
  assert.equal(await input.evaluate((el) => getComputedStyle(el).fontSize), '16px');
  assert.equal(await page.getByTestId('phone-country').evaluate((el) => getComputedStyle(el).fontSize), '16px');
  assert.equal(await page.getByTestId('phone-country').inputValue(), 'IN');
  assert.equal(await page.getByTestId('phone-purpose').innerText(), 'Optional. We\'ll only use it to help you recover your account and for security alerts. Never shown to other members.');
  assert.match(await page.getByTestId('phone-consent').innerText(), /Privacy Policy/);
}

(async () => {
  console.log('Seeding fictional members'); await seedMember();
  const browser = await chromium.launch({ channel: 'chrome', headless: true, timeout: 60000 });
  const logs = [], errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    context.on('page', (p) => { p.on('console', (m) => logs.push(m.text())); p.on('pageerror', (e) => errors.push(e.message)); });
    const page = await context.newPage(); page.setDefaultTimeout(60000);

    console.log('SKIP: sign-up step, bad number, then skip');
    await signIn(page, skipper); await basics(page); await page.getByTestId('phone-number').waitFor(); await checkField(page);
    await page.getByTestId('phone-number').fill('12345 67890'); await page.getByTestId('phone-number').blur();
    assert.match(await page.getByTestId('phone-error').innerText(), /10-digit Indian mobile number/); assert(await page.getByTestId('phone-save').isDisabled(), 'Save is off for an impossible number');
    for (const width of [320, 390, 430, 1280]) { await page.setViewportSize({ width, height: 844 }); assert(await noOverflow(page), `overflow at ${width}`); await page.screenshot({ path: `/tmp/muse-phone-step-${width}.png`, fullPage: true }); }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId('phone-skip').click(); await page.getByTestId('photos-continue').waitFor();
    assert.equal((await phoneDoc(skipper).get()).exists, false); console.log('PASS skip: nothing stored, sign-up continues');

    console.log('ADD (sign-up): UK number typed with +44 overrides the India picker');
    const page2 = await (await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(); page2.setDefaultTimeout(60000);
    page2.on('console', (m) => logs.push(m.text())); page2.on('pageerror', (e) => errors.push(e.message));
    await signIn(page2, adder); await basics(page2); await page2.getByTestId('phone-number').waitFor();
    await page2.getByTestId('phone-number').fill('+44 7400 123456'); await page2.getByTestId('phone-save').click(); await page2.getByTestId('photos-continue').waitFor();
    const added = (await phoneDoc(adder).get()).data(); assert.deepEqual({ ...added, updatedAt: 0 }, { e164: '+447400123456', country: 'GB', verified: false, updatedAt: 0 });
    const profile = (await db.doc(`users/${adder}`).get()).data(); assert(!JSON.stringify(profile).includes('7400123456')); console.log('PASS add during sign-up: private, normalised, unverified, not on the profile');

    console.log('SETTINGS: add, edit, remove');
    const page3 = await (await browser.newContext({ viewport: { width: 320, height: 800 }, serviceWorkers: 'block' })).newPage(); page3.setDefaultTimeout(60000);
    page3.on('console', (m) => logs.push(m.text())); page3.on('pageerror', (e) => errors.push(e.message));
    await signIn(page3, member); await page3.getByTestId('tab-profile').click(); await page3.getByTestId('profile-settings').click();
    const row = page3.getByTestId('settings-phone'); await row.scrollIntoViewIfNeeded(); await row.waitFor(); assert.match(await row.innerText(), /Add/);
    await row.click(); await page3.getByTestId('phone-sheet').waitFor(); await checkField(page3); assert(await noOverflow(page3));
    await page3.getByTestId('phone-number').fill('98765 43210'); await page3.getByTestId('phone-save').click(); await page3.getByTestId('phone-sheet').waitFor({ state: 'hidden' });
    let stored = (await phoneDoc(member).get()).data(); assert.equal(stored.e164, '+919876543210'); assert.equal(stored.country, 'IN'); assert.equal(stored.verified, false);
    assert.doesNotMatch(await row.innerText(), /98765/); assert.match(await row.innerText(), /\+91 •+210/); console.log('PASS add in Settings (row shows it masked)');
    await row.click(); await page3.getByTestId('phone-sheet').waitFor(); assert.equal(await page3.getByTestId('phone-number').inputValue(), '98765 43210');
    await page3.getByTestId('phone-country').selectOption('GB'); await page3.getByTestId('phone-number').fill('07400 123456'); await page3.getByTestId('phone-save').click(); await page3.getByTestId('phone-sheet').waitFor({ state: 'hidden' });
    stored = (await phoneDoc(member).get()).data(); assert.equal(stored.e164, '+447400123456'); assert.equal(stored.country, 'GB'); console.log('PASS edit: country changed, trunk 0 dropped');
    await row.click(); await page3.getByTestId('phone-sheet').waitFor(); await page3.getByTestId('phone-number').fill('1234'); await page3.getByTestId('phone-number').blur();
    await page3.getByTestId('phone-error').waitFor(); assert.equal((await phoneDoc(member).get()).get('e164'), '+447400123456'); await page3.getByTestId('phone-cancel').click();
    await row.click(); await page3.getByTestId('phone-sheet').waitFor(); await page3.getByTestId('phone-remove').click(); await page3.getByTestId('phone-sheet').waitFor({ state: 'hidden' });
    await until(async () => !(await phoneDoc(member).get()).exists, 'number removed'); assert.match(await row.innerText(), /Add/); console.log('PASS impossible number refused, cancel keeps the old one, remove deletes it');

    assert.deepEqual(errors, []); assert(!logs.some((l) => /9876543210|7400\s?123456/.test(l)), 'number leaked to the console');
    console.log('PASS no browser errors and no number in the console'); await context.close();
  } catch (error) { for (const c of browser.contexts()) for (const p of c.pages()) { console.error('QA URL', p.url()); console.error((await p.locator('body').innerText().catch(() => '')).slice(0, 4000)); await p.screenshot({ path: '/tmp/muse-phone-failure.png', timeout: 5000 }).catch(() => undefined); } throw error; } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
