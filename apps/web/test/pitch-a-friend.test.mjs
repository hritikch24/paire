import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { BANNED } from "../content/campaigns.mjs";
import {
  beaconBody, buildPitch, consentOk, drawSlide, FIRST_DATES, footer, GREEN_FLAGS, LIMITS, PAIRE_THEME, PITCH_EVENTS,
  sanitize, SLIDE_H, SLIDE_W, slides, whatsappText
} from "../site/pitch-a-friend/pitch-core.mjs";

const web = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(web, path), "utf8");
const yes = { adult: true, agreed: true };
const good = { consent: yes, name: "Ria", flags: ["kind", "funny", "chai"], custom: "Drove four hours to bring me soup", firstDate: "museum", goodToKnow: "Will judge your chai order", pitcher: "Sam" };

test("consent: both boxes gate the form and the pitch", () => {
  assert.equal(consentOk(yes), true);
  for (const c of [undefined, {}, { adult: true }, { agreed: true }, { adult: true, agreed: false }, { adult: "true", agreed: true }]) {
    assert.equal(consentOk(c), false, JSON.stringify(c));
    const r = buildPitch({ ...good, consent: c });
    assert.equal(r.ok, false);
    assert.match(r.problems.join(" "), /Tick both boxes/);
  }
  const html = read("site/pitch-a-friend/index.html");
  assert.match(html, /<section class="card" id="step-form"[^>]*hidden>/, "form starts hidden");
  assert.match(html, /id="go" disabled/, "start button starts disabled");
});

test("sanitize: phone numbers, emails, handles, UPI ids and links are stripped", () => {
  const cases = [
    ["call 98765 43210 anytime", "call anytime"],
    ["+91-98765-43210", ""],
    ["(011) 2345 6789 office", "office"],
    ["mail ria@example.com", "mail"],
    ["insta @ria.k pls", "insta pls"],
    ["UPI ria@okicici", "UPI"],
    ["see https://x.y/z now", "see now"],
    ["www.ria.in rocks", "rocks"],
    ["ria.com/me hi", "hi"],
    ["<b>bold</b>", "b bold /b"]
  ];
  for (const [input, want] of cases) {
    const { text, removed } = sanitize(input, 100);
    assert.equal(text, want, input);
    if (input !== "<b>bold</b>") assert.equal(removed, true, input);
    assert.doesNotMatch(text, /\d{7}|@|https?:|www\./, input);
  }
  assert.deepEqual(sanitize("Loves 2 dogs and 1 cat", 100), { text: "Loves 2 dogs and 1 cat", removed: false });
});

test("every field of a finished pitch is free of contact details", () => {
  const dirty = { consent: yes, name: "Ria 9876543210", flags: ["kind"], custom: "dm @ria_k or ria@x.co", firstDate: "cafe", goodToKnow: "wa.me/919876543210 or http://bit.ly/x", pitcher: "Sam @sam" };
  const r = buildPitch(dirty);
  assert.equal(r.ok, true);
  assert.equal(r.notes.length, 4);
  const all = JSON.stringify(r.pitch) + whatsappText(r.pitch);
  assert.doesNotMatch(all, /\d{6}|@|https?:|wa\.me|bit\.ly/);
});

test("length caps hold for every field", () => {
  const r = buildPitch({ ...good, name: "N".repeat(80), custom: "c ".repeat(90), goodToKnow: "g".repeat(300), pitcher: "P".repeat(80) });
  assert.equal(r.ok, true);
  assert.ok(r.pitch.name.length <= LIMITS.name);
  assert.ok(r.pitch.custom.length <= LIMITS.custom);
  assert.ok(r.pitch.goodToKnow.length <= LIMITS.goodToKnow);
  assert.ok(r.pitch.pitcher.length <= LIMITS.pitcher);
  assert.equal(buildPitch({ ...good, flags: ["kind", "funny", "chai", "loyal"] }).ok, false);
  assert.equal(buildPitch({ ...good, firstDate: "rooftop-at-night" }).ok, false);
  assert.equal(buildPitch({ ...good, flags: [], custom: "" }).ok, false);
  assert.equal(buildPitch({ ...good, flags: ["kind", "not-a-flag"] }).pitch.flags.length, 1);
});

test("five slides; the WhatsApp text carries exactly the slide words", () => {
  const { pitch } = buildPitch(good);
  const deck = slides(pitch);
  assert.equal(deck.length, 5);
  assert.deepEqual(deck.map((s) => s.kicker), ["A PITCH FOR", "WHY THEY'RE A CATCH", "GREEN FLAGS", "PERFECT FIRST DATE", "WANT AN INTRO?"]);
  const text = whatsappText(pitch);
  for (const slide of deck) {
    assert.ok(text.includes(slide.title), slide.title);
    for (const line of slide.lines) assert.ok(text.includes(line), line);
  }
  assert.ok(text.endsWith(footer()));
  assert.equal(footer(), "made at paire.in/pitch-a-friend");
  assert.match(deck[4].lines.join(" "), /Not a Paire profile\. 18\+\./);
});

function fakeCanvas() {
  const calls = [];
  const ctx = new Proxy({ measureText: (t) => ({ width: String(t).length * 26 }) }, {
    get: (target, key) => key in target ? target[key] : (...args) => calls.push([key, ...args]),
    set: (target, key, value) => { calls.push([`set:${String(key)}`, value]); return true; }
  });
  return { width: 300, height: 150, calls, getContext: (kind) => (kind === "2d" ? ctx : null) };
}

test("each slide renders at 1080x1920 with its words and the footer", () => {
  const { pitch } = buildPitch(good);
  slides(pitch).forEach((slide, i) => {
    const canvas = fakeCanvas();
    assert.equal(drawSlide(canvas, slide, i), true);
    assert.equal(canvas.width, SLIDE_W);
    assert.equal(canvas.height, SLIDE_H);
    assert.deepEqual([SLIDE_W, SLIDE_H], [1080, 1920]);
    const drawn = canvas.calls.filter(([k]) => k === "fillText").map(([, t]) => t).join(" ");
    assert.ok(drawn.includes("made at paire.in/pitch-a-friend"));
    for (const word of slide.title.split(" ")) assert.ok(drawn.includes(word), word);
  });
  assert.equal(drawSlide({ getContext: () => null }, slides(pitch)[0], 0), false);
});

test("a brand can theme the deck without touching the code", () => {
  const theme = { ...PAIRE_THEME, brand: "Other", domain: "other.example", firstDates: [{ id: "walk", label: "A walk" }] };
  const r = buildPitch({ ...good, firstDate: "walk" }, theme);
  assert.equal(r.ok, true);
  assert.match(whatsappText(r.pitch, theme), /made at other\.example\/pitch-a-friend$/);
  assert.match(slides(r.pitch, theme)[4].lines.join(" "), /Not a Other profile/);
});

test("no network request carries form values", async () => {
  const seen = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (...args) => { seen.push(JSON.stringify(args)); return new Response(""); };
  try {
    const r = buildPitch(good);
    const deck = slides(r.pitch);
    deck.forEach((s, i) => drawSlide(fakeCanvas(), s, i));
    whatsappText(r.pitch);
  } finally { globalThis.fetch = realFetch; }
  assert.deepEqual(seen, [], "the core never calls fetch");
  for (const e of PITCH_EVENTS) assert.deepEqual(Object.keys(JSON.parse(beaconBody("/pitch-a-friend/", e))), ["p", "e"]);
  assert.equal(beaconBody("/pitch-a-friend/", "Ria"), null, "only known step names");
  const app = read("site/pitch-a-friend/app.mjs");
  assert.equal((app.match(/sendBeacon/g) ?? []).length, 1);
  assert.match(app, /beaconBody\("\/pitch-a-friend\/", e\)/);
  assert.doesNotMatch(app, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML|location\.hash|history\./);
  assert.doesNotMatch(read("site/pitch-a-friend/pitch-core.mjs"), /fetch\(|XMLHttpRequest|sendBeacon|import /);
});

test("chips and copy stay honest", () => {
  assert.equal(GREEN_FLAGS.length, 24);
  assert.equal(new Set(GREEN_FLAGS.map((f) => f.id)).size, 24);
  assert.equal(new Set(FIRST_DATES.map((f) => f.id)).size, FIRST_DATES.length);
  for (const item of [...GREEN_FLAGS, ...FIRST_DATES]) for (const pattern of BANNED) assert.doesNotMatch(item.label, pattern, item.id);
  assert.doesNotMatch(FIRST_DATES.map((d) => d.label).join(" "), /home|my place|night drive|hotel|rooftop/i);
  const html = read("site/pitch-a-friend/index.html");
  for (const must of [/18\+/, /our own dating app/, /sending messages is paid/i, /meet in public places/i]) assert.match(html, must);
  assert.doesNotMatch(html, /compatib|gets? (you )?dates|guarantee|\d+\s*(users|members|matches)/i);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  for (const block of html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(block.replace(/<\/?script[^>]*>/g, ""));
});
