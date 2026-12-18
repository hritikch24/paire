import assert from "node:assert/strict";
import test from "node:test";
import { BANNED } from "../content/campaigns.mjs";
import { buildVouch, cleanLine, cleanName, MAX_LINE, QUALITIES, RELATIONS, shareLink } from "../site/vouch/core.mjs";

test("a vouch reads naturally and is written for the friend to use", () => {
  const v = buildVouch({ name: "asha k", relation: "college", qualities: ["kind", "funny", "listener"], line: "Once drove four hours to bring me soup." });
  assert.equal(v.ok, true);
  assert.equal(v.profileLine, 'My college friend says I\'m kind to everyone, properly funny and a great listener. In their words: "Once drove four hours to bring me soup."');
  assert.match(v.message, /^Hi Asha! I wrote this for your dating profile\. Use it, change it or ignore it, it's up to you:/);
  assert.equal(buildVouch({ name: "", relation: "friend", qualities: ["calm"], line: "" }).profileLine, "My friend says I'm calm when things go wrong.");
  assert.equal(buildVouch({ name: "", relation: "friend", qualities: ["calm", "kind"], line: "" }).profileLine, "My friend says I'm calm when things go wrong and kind to everyone.");
});

test("bad input is refused with plain reasons", () => {
  assert.equal(buildVouch({ relation: "friend", qualities: [] }).ok, false);
  assert.equal(buildVouch({ relation: "friend", qualities: ["kind", "funny", "calm", "loyal"] }).ok, false);
  assert.equal(buildVouch({ relation: "boss", qualities: ["kind"] }).ok, false);
  for (const line of ["call 9876543210", "insta: @asha.k", "mail me a@b.co", "UPI asha@okicici"]) {
    const v = buildVouch({ relation: "friend", qualities: ["kind"], line });
    assert.equal(v.ok, false, line);
    assert.match(v.problems.join(" "), /Contact details don't belong/);
  }
  assert.equal(buildVouch({ relation: "friend", qualities: ["kind", "nope"], line: "" }).ok, true);
});

test("names and lines are cleaned", () => {
  assert.equal(cleanName("  asha k "), "Asha");
  assert.equal(cleanName("<b>x</b>"), "B");
  assert.equal(cleanName("12345"), "");
  assert.equal(cleanName("a".repeat(40)).length, 20);
  assert.equal(cleanLine("one\ntwo   three <script> https://x.y/z"), "one two three script");
  assert.equal(cleanLine("x".repeat(300)).length, MAX_LINE);
});

test("phrases are honest, comma-free and the share link never carries the vouch", () => {
  for (const q of QUALITIES) {
    assert.doesNotMatch(q.phrase, /,/, q.id);
    for (const pattern of BANNED) assert.doesNotMatch(q.phrase, pattern, q.id);
  }
  assert.equal(new Set(QUALITIES.map((q) => q.id)).size, QUALITIES.length);
  assert.equal(new Set(RELATIONS.map((r) => r.id)).size, RELATIONS.length);
  assert.equal(shareLink("https://www.paire.in"), "https://www.paire.in/vouch/?utm_source=vouch_share");
});
