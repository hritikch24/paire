import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { checkBio, cleanTopic, EXAMPLES, MAX_CHARS, openers, PROMPTS, wordCount } from "../site/dating-bio/core.mjs";
import { sitePages, sitePagesSource } from "../scripts/site-pages.mjs";

const web = resolve(import.meta.dirname, "..");

test("an empty bio gets no verdicts", () => {
  const report = checkBio("   ");
  assert.equal(report.empty, true);
  assert.equal(report.done, 0);
  assert.ok(report.checks.every((check) => check.ok === null));
});

test("a short generic bio gets the length, detail, intention and opening tips", () => {
  const report = checkBio("Foodie. Love to travel. Just ask me.");
  const byId = Object.fromEntries(report.checks.map((check) => [check.id, check]));
  assert.equal(byId.length.ok, false);
  assert.equal(byId.specific.ok, false);
  assert.match(byId.specific.tip, /foodie/i);
  assert.match(byId.specific.tip, /travelling/i);
  assert.equal(byId.intention.ok, false);
  assert.equal(byId.invite.ok, false);
  assert.ok(report.done < report.total);
});

test("negative rules and shouting are flagged", () => {
  const negative = checkBio("No time pass. Swipe left if you can't hold a conversation. Looking for something serious and real with a kind person.");
  assert.equal(negative.checks.find((check) => check.id === "positive").ok, false);
  const loud = checkBio("LOOKING FOR SOMEONE WHO LOVES CRICKET AND CHAI AND LONG DRIVES ON SUNDAYS");
  assert.equal(loud.checks.find((check) => check.id === "easy-read").ok, false);
});

test("contact and payment details trigger the safety warning", () => {
  assert.deepEqual(checkBio("Call me on 98765 43210 for chai").warnings, ["a phone number"]);
  assert.ok(checkBio("Insta: chai.and.trails").warnings.includes("a messaging or social account"));
  assert.ok(checkBio("mail me at someone@example.com").warnings.includes("an email address"));
  assert.ok(checkBio("find me @chai_trails").warnings.includes("a social handle"));
  assert.ok(checkBio("send to my UPI").warnings.includes("payment details"));
  assert.deepEqual(checkBio("I ran 5 km in 28 minutes on Sunday").warnings, []);
});

test("Hinglish is recognised and welcomed", () => {
  assert.equal(checkBio("Chai pe charcha meri favourite activity hai").hinglish, true);
  assert.equal(checkBio("Tea on the balcony every Sunday").hinglish, false);
});

test("every example bio passes at least five of the six checks and has no contact details", () => {
  for (const [key, group] of Object.entries(EXAMPLES)) {
    assert.ok(group.label && group.lines.length >= 2, key);
    for (const line of group.lines) {
      const report = checkBio(line);
      assert.ok(report.done >= 5, `${key}: ${report.done}/6 for "${line}" (${report.checks.filter((check) => !check.ok).map((check) => check.id).join(", ")})`);
      assert.deepEqual(report.warnings, [], line);
    }
  }
  assert.ok(PROMPTS.length >= 8);
});

test("input is capped and words are counted without emoji", () => {
  assert.equal(checkBio("a".repeat(MAX_CHARS + 500)).chars, MAX_CHARS);
  assert.equal(wordCount("Chai ☕ and trails 🏔️, every Sunday!"), 5);
});

test("first-message ideas use a cleaned topic and never markup", () => {
  assert.deepEqual(openers("food", "   "), []);
  const lines = openers("travel", "<b>Hampi</b>\n{x}");
  assert.equal(lines.length, 2);
  for (const line of lines) assert.doesNotMatch(line, /[<>{}\n]/);
  assert.equal(cleanTopic("x".repeat(90)).length, 40);
  assert.equal(openers("unknown-kind", "Goa").length, 2);
});

test("the page only ever sends a page name and a step name", () => {
  const app = readFileSync(resolve(web, "site/dating-bio/app.mjs"), "utf8");
  assert.equal((app.match(/sendBeacon/g) ?? []).length, 1);
  assert.match(app, /JSON\.stringify\(\{ p: "\/dating-bio\/", e \}\)/);
  assert.doesNotMatch(app, /fetch\(|XMLHttpRequest|localStorage|sessionStorage/);
  const html = readFileSync(resolve(web, "site/dating-bio/index.html"), "utf8");
  assert.match(html, /<link rel="canonical" href="%SITE_URL%\/dating-bio\/">/);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  assert.match(html, /"@type":"FAQPage"/);
  assert.match(html, /<footer class="wrap">/);
});

test("the server's page list matches the site's pages", () => {
  assert.ok(sitePages().includes("dating-bio/"));
  const generated = readFileSync(resolve(web, "../../firebase/functions/src/lib/sitePages.ts"), "utf8");
  assert.equal(generated, sitePagesSource(), "run node apps/web/scripts/site-pages.mjs");
  execFileSync(process.execPath, [resolve(web, "scripts/site-pages.mjs"), "--check"]);
});
