import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { BANNED, campaigns, CITY_PAGES, DISCLOSURE, FEATURES, phase, TOOLS, validateCampaign } from "../content/campaigns.mjs";
import { renderCampaign } from "../scripts/campaign-pages.mjs";
import { sitePages } from "../scripts/site-pages.mjs";

const web = resolve(import.meta.dirname, "..");
const good = { slug: "test-campaign", status: "live", start: "2026-12-20", end: "2027-01-02", headline: "A headline that is fine", description: "A description that is long enough to pass the minimum length rule.", points: ["One point."], tool: "date-ideas", feature: "trust", city: "delhi", ref: "c_test", image: null };

test("every campaign in the file is valid, with unique slugs and tags", () => {
  const imageExists = (file) => existsSync(resolve(web, "site/c/images", file));
  for (const c of campaigns) assert.deepEqual(validateCampaign(c, { imageExists }), [], c.slug);
  assert.equal(new Set(campaigns.map((c) => c.slug)).size, campaigns.length);
  assert.equal(new Set(campaigns.map((c) => c.ref)).size, campaigns.length);
});

test("tools, cities and features point at real pages and live claims", () => {
  const pages = new Set(sitePages());
  for (const tool of Object.values(TOOLS)) {
    assert.ok(existsSync(resolve(web, "site", tool.path.slice(1), "index.html")), tool.path);
    assert.ok(existsSync(resolve(web, "site", tool.image.slice(1))), tool.image);
  }
  for (const place of Object.values(CITY_PAGES)) assert.ok(pages.has(place.page), place.page);
  for (const text of [...Object.values(FEATURES), DISCLOSURE]) for (const pattern of BANNED) assert.doesNotMatch(text, pattern);
  assert.match(DISCLOSURE, /18\+/);
  assert.match(DISCLOSURE, /each sender needs Plus or Unlimited Chat/);
});

test("validation rejects bad campaigns", () => {
  assert.deepEqual(validateCampaign(good), []);
  const bad = (patch) => validateCampaign({ ...good, ...patch });
  assert.ok(bad({ slug: "Bad Slug" }).length);
  assert.ok(bad({ end: "2026-12-01" }).length);
  assert.ok(bad({ start: "2026-02-30" }).length);
  assert.ok(bad({ tool: "tinder" }).length);
  assert.ok(bad({ feature: "ai-matching" }).length);
  assert.ok(bad({ city: "london" }).length);
  assert.ok(bad({ ref: "has space" }).length);
  assert.ok(bad({ headline: "Join 10,000 singles in Delhi today" }).length);
  assert.ok(bad({ description: "Guaranteed matches with verified profiles for every member who signs up." }).length);
  assert.ok(bad({ points: ["Free chat for everyone this week"] }).length);
  assert.ok(bad({ points: ["<script>alert(1)</script>"] }).length);
  assert.ok(bad({ points: ["See https://example.com"] }).length);
  assert.ok(bad({ image: "../../secret.png" }).length);
  assert.ok(validateCampaign({ ...good, image: "missing.png" }, { imageExists: () => false }).length);
});

test("phases follow India dates", () => {
  assert.equal(phase(good, "2026-12-19"), "upcoming");
  assert.equal(phase(good, "2026-12-20"), "running");
  assert.equal(phase(good, "2027-01-02"), "running");
  assert.equal(phase(good, "2027-01-03"), "ended");
  assert.equal(phase({ ...good, end: null }, "2030-01-01"), "running");
  assert.equal(phase({ ...good, status: "ended" }, "2026-12-25"), "ended");
});

test("rendered page is noindex, escaped, on-site only, tagged and disclosed", () => {
  const html = renderCampaign({ ...good, headline: "Tom & Jerry's \"first\" date" }, { origin: "https://www.paire.in", today: "2026-12-25" });
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.paire\.in\/c\/test-campaign\/">/);
  assert.match(html, /Tom &amp; Jerry&#39;s &quot;first&quot; date/);
  assert.doesNotMatch(html, /Tom & Jerry's "first"/);
  assert.match(html, /href="\/date-ideas\/\?utm_source=c_test"/);
  assert.match(html, /href="\/app\/\?utm_source=c_test"/);
  assert.match(html, /s:q\.get\('utm_source'\)\|\|"c_test"/);
  assert.match(html, /href="\/dating\/delhi\/"/);
  assert.ok(html.includes(DISCLOSURE.replace("'", "&#39;")));
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) assert.ok(href.startsWith("/") || href.startsWith("#") || href.startsWith("https://www.paire.in/"), href);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  assert.match(renderCampaign(good, { origin: "https://www.paire.in", today: "2027-02-01" }), /This campaign has ended/);
});
