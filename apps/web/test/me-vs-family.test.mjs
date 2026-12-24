import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { BANNED } from "../content/campaigns.mjs";
import { beaconBody, CARD_H, CARD_W, CHIPS, compare, decode, drawResult, encode, FAMILY_EVENTS, lohriCopyOn, parentMessage, PICKS, validPicks } from "../site/me-vs-family/core.mjs";

const web = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(web, path), "utf8");
const you = ["kind", "family", "travel", "funny", "honest"];
const parent = ["kind", "family", "elders", "faith", "same-city"];

// Lint: options that would endorse discrimination never appear in the chips or prompts.
const FORBIDDEN = /\b(caste|jaati?|jati|gotra|kundli|kundali|manglik|varna|brahmin|rajput|jat|baniya|bania|kayastha|dalit|obc|sc\/st|hindu|muslim|islam\w*|sikh|christian|jain|buddhist|parsi|jewish|religio\w*|dharam|mazhab|skin|fair|fairness|gora|gori|wheatish|dusky|dark|complexion|rang|height|tall|short|kad|feet|salary|income|package|lpa|ctc|lakh|crore|earn\w*|rich|wealth|dowry|dahej|property|community|biradari)\b/i;

test("lint: no caste, religion name, skin, height, salary or gotra option", () => {
  assert.equal(CHIPS.length, 20);
  assert.equal(new Set(CHIPS.map((c) => c.id)).size, 20);
  const prompts = compare(you, parent).prompts.join(" ");
  for (const chip of CHIPS) {
    for (const text of [chip.id, chip.en, chip.hi]) assert.doesNotMatch(text, FORBIDDEN, `${chip.id}: ${text}`);
    for (const pattern of BANNED) assert.doesNotMatch(`${chip.en} ${chip.hi}`, pattern, chip.id);
  }
  assert.doesNotMatch(prompts, FORBIDDEN);
  // The lint itself catches what it should.
  for (const bad of ["Same caste", "Fair skin", "Height 5 feet", "Good salary", "Same gotra", "Hindu family", "Kundli match"]) assert.match(bad, FORBIDDEN, bad);
});

test("fragment round-trips for the parent link and the result link", () => {
  assert.deepEqual(decode(`#${encode(you)}`), { you, parent: null });
  assert.deepEqual(decode(encode(you, parent)), { you, parent });
  assert.match(encode(you), /^v1\.[0-9a-j]{5}\.[0-9a-z]$/);
  assert.ok(encode(you, parent).length <= 20);
});

test("tampered or junk fragments are rejected", () => {
  const good = encode(you, parent);
  const flip = (s, i) => s.slice(0, i) + (s[i] === "0" ? "1" : "0") + s.slice(i + 1);
  for (const bad of [
    "", "#", "v2" + good.slice(2), flip(good, 3), flip(good, 9), good.slice(0, -1) + (good.at(-1) === "a" ? "b" : "a"),
    "v1.00000.x", "v1.0123k.5", "v1.0123.5", "v1.012345.5", "v1.01234.56789.01234.0", "#v1.<scr>.1", "x".repeat(200)
  ]) assert.equal(decode(bad), null, bad);
});

test("exactly 5 unique known picks, on both sides", () => {
  assert.equal(PICKS, 5);
  assert.equal(validPicks(you.slice(0, 4)), null);
  assert.equal(validPicks([...you, "calm"]), null);
  assert.equal(validPicks(["kind", "kind", "family", "travel", "funny"]), null);
  assert.equal(validPicks(["kind", "family", "travel", "funny", "salary"]), null);
  assert.throws(() => encode(you.slice(0, 4)));
  assert.throws(() => encode(you, parent.slice(0, 3)));
  assert.throws(() => compare(you, ["kind"]));
});

test("result: 'You agree on X of 5' and 3 talk prompts, disagreements first", () => {
  const r = compare(you, parent);
  assert.equal(r.agree, 2);
  assert.equal(r.headline, "You agree on 2 of 5");
  assert.equal(r.prompts.length, 3);
  assert.match(r.prompts[0], /^They picked "Respects elders/);
  assert.match(r.prompts[1], /^You picked "Loves to travel/);
  const same = compare(you, [...you].reverse());
  assert.equal(same.headline, "You agree on 5 of 5");
  assert.equal(same.prompts.length, 3);
  assert.match(same.prompts[0], /^You both picked/);
  assert.equal(compare(you, ["calm", "space", "talks", "loyal", "listens"]).agree, 0);
});

test("the result card renders at 1080x1920", () => {
  const calls = [];
  const ctx = new Proxy({ measureText: (t) => ({ width: String(t).length * 22 }) }, {
    get: (target, key) => key in target ? target[key] : (...args) => calls.push([key, ...args]),
    set: () => true
  });
  const canvas = { width: 1, height: 1, getContext: () => ctx };
  assert.equal(drawResult(canvas, compare(you, parent)), true);
  assert.deepEqual([canvas.width, canvas.height], [CARD_W, CARD_H]);
  assert.deepEqual([CARD_W, CARD_H], [1080, 1920]);
  const drawn = calls.filter(([k]) => k === "fillText").map(([, t]) => t).join(" ");
  assert.match(drawn, /You agree on 2 of 5/);
  assert.match(drawn, /made at paire\.in\/me-vs-family/);
  assert.match(drawn, /not a match score/);
});

test("no fetch carries picks; the picks live only in the fragment", async () => {
  const seen = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (...args) => { seen.push(args); return new Response(""); };
  try { compare(you, parent); encode(you, parent); decode(encode(you)); parentMessage("https://www.paire.in", you); } finally { globalThis.fetch = real; }
  assert.deepEqual(seen, []);
  for (const e of FAMILY_EVENTS) assert.deepEqual(JSON.parse(beaconBody(e)), { p: "/me-vs-family/", e });
  assert.equal(beaconBody("kind"), null);
  const message = parentMessage("https://www.paire.in", you);
  const url = new URL(message.split("\n")[1]);
  assert.equal(url.pathname, "/me-vs-family/");
  assert.equal(url.search, "?utm_source=family_share");
  assert.equal(url.hash, `#${encode(you)}`);
  const app = read("site/me-vs-family/app.mjs");
  assert.equal((app.match(/sendBeacon/g) ?? []).length, 1);
  assert.doesNotMatch(app, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML/);
  assert.doesNotMatch(read("site/me-vs-family/core.mjs"), /fetch\(|XMLHttpRequest|sendBeacon|^import /m);
});

test("Lohri copy is date-gated; the page copy stays honest", () => {
  const at = (iso) => Date.parse(iso);
  assert.equal(lohriCopyOn(at("2026-12-24T06:00:00Z")), false);
  assert.equal(lohriCopyOn(at("2027-01-12T18:29:00Z")), false);
  assert.equal(lohriCopyOn(at("2027-01-12T18:31:00Z")), true);
  assert.equal(lohriCopyOn(at("2027-01-20T18:00:00Z")), true);
  assert.equal(lohriCopyOn(at("2027-01-20T18:31:00Z")), false);
  const html = read("site/me-vs-family/index.html");
  assert.match(html, /id="lohri" hidden/);
  for (const must of [/18\+/, /our own dating app/, /sending messages is paid/i, /meet in public places/i, /Nothing is stored by Paire/]) assert.match(html, must);
  assert.doesNotMatch(html, /compatib|family[- ]approved|arranged[- ]marriage alternative|matchmak|guarantee|\d+\s*(users|members|matches)/i);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  for (const block of html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(block.replace(/<\/?script[^>]*>/g, ""));
});
