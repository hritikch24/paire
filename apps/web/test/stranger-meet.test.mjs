import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { APP_QUERY, CAMPAIGN, DISCLOSURE, EDITION, EDITIONS, EVENTS, PLANS, STANDARD, appLink, campaignState, countdownLabel, daysLeft, daysToNewYearsEve, editionCopy, editionFor, endsLabel, shareLink, statusLine } from "../site/stranger-meet/core.mjs";
import { MEET_SHARE_CARDS, closeDiwali, closeStrangerMeet, expireCampaigns, stampStrangerMeetEdition, strangerMeetEditionPage, strangerMeetOpen } from "../scripts/seasonal.mjs";

const web = resolve(import.meta.dirname, "..");
const root = resolve(web, "../..");
const read = (path) => readFileSync(resolve(web, path), "utf8");
const page = read("site/stranger-meet/index.html");
const ist = (local) => Date.parse(`${local}+05:30`);
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

test("the window is India time: opens 20 Dec, closes after 2 Jan", () => {
  assert.equal(campaignState(ist("2026-12-19T23:59:59")), "soon");
  assert.equal(campaignState(ist("2026-12-20T00:00:00")), "open");
  assert.equal(campaignState(ist("2027-01-02T23:59:59")), "open");
  assert.equal(campaignState(ist("2027-01-03T00:00:00")), "closed");
  assert.equal(strangerMeetOpen(ist("2027-01-02T23:59:59")), true);
  assert.equal(strangerMeetOpen(ist("2027-01-03T00:00:00")), false);
  assert.equal(statusLine(ist("2026-12-22T10:00:00")).text, "Open now through 2 January, India time.");
  assert.equal(statusLine(ist("2027-01-03T10:00:00")).state, "closed");
});

test("the countdown is a calendar fact, never a count of people", () => {
  assert.equal(daysToNewYearsEve(ist("2026-12-22T10:00:00")), 9);
  assert.equal(countdownLabel(ist("2026-12-22T10:00:00")), "9 days to New Year's Eve");
  assert.equal(countdownLabel(ist("2026-12-30T10:00:00")), "New Year's Eve is tomorrow");
  assert.equal(countdownLabel(ist("2026-12-31T10:00:00")), "It's New Year's Eve");
  assert.equal(countdownLabel(ist("2027-01-01T10:00:00")), "Happy New Year");
});

test("the dates and plan ids match the app and the server", () => {
  const server = readFileSync(resolve(root, "firebase/functions/src/lib/newYear.ts"), "utf8");
  const app = readFileSync(resolve(root, "apps/muse-mobile/src/data/strangerMeet.ts"), "utf8");
  assert.match(server, new RegExp(`NEWYEAR_EDITION = "${EDITION.id}"`));
  assert.match(server, new RegExp(`NEWYEAR_PICKS = \\[${PLANS.map((p) => `"${p}"`).join(", ")}\\]`));
  assert.match(app, new RegExp(`NEWYEAR_PICKS = \\[${PLANS.map((p) => `"${p}"`).join(", ")}\\]`));
  assert.match(app, new RegExp(`id: "${EDITION.id}"`));
  assert.match(app, new RegExp(`appQuery: "${APP_QUERY}"`));
  assert.match(server, /2026-12-20T00:00:00\+05:30/);
  assert.match(server, /2027-01-03T00:00:00\+05:30/);
  assert.equal(EDITION.opensOn, "2026-12-20");
  assert.equal(EDITION.lastDay, "2027-01-02");
});

test("links into the app open Stranger Meet and keep only plain UTM words", () => {
  assert.equal(appLink(""), `/app/?explore=newyear&utm_source=stranger-meet&utm_campaign=${CAMPAIGN}`);
  assert.equal(appLink("?utm_source=ig&utm_medium=story&utm_content=a-1"), `/app/?explore=newyear&utm_source=ig&utm_campaign=${CAMPAIGN}&utm_medium=story&utm_content=a-1`);
  const hostile = appLink("?utm_source=<script>&utm_campaign=" + "x".repeat(200) + "&redirect=https://evil.example&utm_medium=a b");
  assert.equal(hostile, `/app/?explore=newyear&utm_source=stranger-meet&utm_campaign=${CAMPAIGN}`);
  for (const bad of [null, undefined, 42, {}]) assert.match(appLink(bad), /^\/app\/\?explore=newyear/);
  assert.equal(shareLink("https://www.paire.in"), `https://www.paire.in/stranger-meet/?utm_source=share&utm_medium=friend&utm_campaign=${CAMPAIGN}`);
  assert.equal(shareLink("https://www.paire.in", "christmas"), `https://www.paire.in/stranger-meet/christmas/?utm_source=share&utm_medium=friend&utm_campaign=${CAMPAIGN}&utm_content=christmas`);
  assert.equal(shareLink("https://www.paire.in", "newyear"), `https://www.paire.in/stranger-meet/new-year/?utm_source=share&utm_medium=friend&utm_campaign=${CAMPAIGN}&utm_content=newyear`);
  assert.equal(shareLink("https://www.paire.in", "closed"), `https://www.paire.in/stranger-meet/?utm_source=share&utm_medium=friend&utm_campaign=${CAMPAIGN}`);
});

test("the page is registered: social image, canonical, one H1, 18+, safety and privacy links", () => {
  assert.ok(existsSync(resolve(web, "site/stranger-meet/og.png")));
  assert.match(page, /<link rel="canonical" href="%SITE_URL%\/stranger-meet\/">/);
  assert.match(page, /<meta property="og:image" content="%SITE_URL%\/stranger-meet\/og\.png">/);
  const openHeadings = page.match(/<h1\b/g) ?? [];
  assert.equal(openHeadings.length, 1, "exactly one H1 while open");
  assert.match(page, /18\+|18 and over/);
  assert.match(page, /href="\/safety\/"/);
  assert.match(page, /href="\/privacy\/"/);
  assert.match(page, /<html lang="en-IN" data-meet="open">/);
  const build = read("scripts/build.mjs");
  assert.match(build, /"stranger-meet\/index\.html"/);
  assert.match(build, /strangerMeetOpen\(\) \? \["\/stranger-meet\/"\]/);
  assert.match(read("scripts/render-pages.mjs"), /\/stranger-meet\//);
  assert.match(readFileSync(resolve(root, "firebase/functions/src/lib/metrics.ts"), "utf8"), /"\/stranger-meet\/"/);
  assert.match(read("site/index.html"), /href="\/stranger-meet\/\?utm_source=home&amp;utm_campaign=stranger-meet-2026"/);
});

test("every button into the app carries the campaign tags", () => {
  const joins = page.match(/<a [^>]*data-meet-join[^>]*>/g) ?? [];
  assert.ok(joins.length >= 3);
  for (const link of joins) assert.match(link, /href="\/app\/\?explore=newyear&amp;utm_source=stranger-meet&amp;utm_campaign=stranger-meet-2026"/);
});

test("the copy is honest: not an event, no promises, no counts, no verification claims, no schema.org Event", () => {
  const text = visible(page);
  assert.match(text, /Paire doesn't host events, book tables or check venues, parties or hosts/);
  assert.match(text, /nobody from Paire attends/);
  assert.match(text, /can't promise a match or company/);
  assert.match(text, /Meet in a public place/);
  assert.match(text, /tell a friend/i);
  assert.match(text, /until 2 January \(India time\)/);
  assert.doesNotMatch(text, /\b\d[\d,]*\+?\s*(?:members|people|singles|users|joined|going)\b/i, "no invented counts");
  assert.doesNotMatch(text, /guarantee|only \d+ (?:spots|left)|hurry|last chance|selling fast|verified|vetted|screened|testimonial|\bOTP\b/i);
  assert.doesNotMatch(page, /"@type":"Event"|schema\.org\/Event|"@type":"(?:Offer|Review|AggregateRating)"/);
  assert.match(text, /Paire doesn't check any party or host/);
});

test("the structured FAQ says exactly what the visible FAQ says", () => {
  const blocks = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1].replace(/\\u003c/g, "<")));
  const faq = blocks.find((b) => b["@type"] === "FAQPage");
  assert.ok(faq);
  const shown = [...page.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(([, q, a]) => [q, a]);
  assert.equal(shown.length, faq.mainEntity.length);
  const unescape = (s) => s.replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  shown.forEach(([q, a], i) => { assert.equal(unescape(q), faq.mainEntity[i].name); assert.equal(unescape(a), faq.mainEntity[i].acceptedAnswer.text); });
});

test("the page script saves nothing and sends only two anonymous action names to the visit counter", () => {
  const script = read("site/stranger-meet/stranger-meet.mjs");
  assert.doesNotMatch(script, /localStorage|sessionStorage|document\.cookie|fetch\(|XMLHttpRequest/);
  const sentEvents = [...script.matchAll(/track\('([a-z_]+)'\)/g)].map((m) => m[1]).sort();
  assert.deepEqual([...new Set(sentEvents)], [...EVENTS].sort());
  assert.match(script, /sendBeacon\?\.\('\/v\/'/);
  const server = readFileSync(resolve(root, "firebase/functions/src/lib/metrics.ts"), "utf8");
  for (const event of EVENTS) assert.match(server, new RegExp(`"${event}"`));
});

test("the build keeps the page unchanged until 2 Jan IST, then closes it: no open copy, FAQ markup or app deep link left", () => {
  for (const now of [ist("2026-12-22T12:00:00"), ist("2027-01-02T23:59:59")]) assert.equal(closeStrangerMeet(page, now), page);
  const closed = closeStrangerMeet(page, ist("2027-01-03T00:00:00"));
  assert.doesNotMatch(closed, /meet-open|FAQPage|id="hero-title"|id="how"|id="faq"|id="plans"|explore=newyear/);
  assert.match(closed, /<html lang="en-IN" data-meet="closed">/);
  assert.equal((closed.match(/<h1\b/g) ?? []).length, 1);
  assert.match(closed, /<h1 id="closed-title">The New Year edition has ended\./);
  assert.match(closed, /<title>Stranger Meet has ended \| Paire<\/title>/);
  assert.match(closed, /content="Stranger Meet, the New Year edition of Paire, ran from 20 December to 2 January and has ended\./);
  assert.doesNotMatch(visible(closed), /Pick the New Year plans|a few steps/);
  assert.equal(closeStrangerMeet("<p>No markers</p>", ist("2027-02-01T00:00:00")), "<p>No markers</p>");
});

test("Diwali's closer is never run on this page: after 10 November it would add a second H1", () => {
  const build = read("scripts/build.mjs");
  assert.match(build, /page\.startsWith\("stranger-meet\/"\) \? stampStrangerMeetEdition\(closeStrangerMeet\(expireCampaigns\(readFileSync\(file, "utf8"\)\)\)\) : closeDiwali\(/);
  // The hazard is real: closeDiwali rewrites any page's #closed-title into an H1.
  assert.equal((closeDiwali(page, ist("2026-12-22T12:00:00")).match(/<h1\b/g) ?? []).length, 2);
  assert.equal(expireCampaigns(page, ist("2027-02-01T00:00:00")), page);
});

test("editions are India-time skins of the same window: Christmas 24-26 Dec, New Year 30 Dec-2 Jan", () => {
  assert.equal(editionFor(ist("2026-12-19T23:59:59")), "closed");
  assert.equal(editionFor(ist("2026-12-23T23:59:59")), "standard");
  assert.equal(editionFor(ist("2026-12-24T00:00:00")), "christmas");
  assert.equal(editionFor(ist("2026-12-26T23:59:59")), "christmas");
  assert.equal(editionFor(ist("2026-12-27T00:00:00")), "standard");
  assert.equal(editionFor(ist("2026-12-30T00:00:00")), "newyear");
  assert.equal(editionFor(ist("2027-01-02T23:59:59")), "newyear");
  assert.equal(editionFor(ist("2027-01-03T00:00:00")), "closed");
  assert.equal(editionCopy(ist("2026-12-28T10:00:00")), STANDARD);
  assert.equal(editionCopy(ist("2027-01-05T10:00:00")), STANDARD);
  for (const edition of Object.values(EDITIONS)) {
    assert.ok(edition.from >= EDITION.opensOn && edition.to <= EDITION.lastDay, "inside the server window");
    assert.ok(edition.openers.length >= 3);
  }
});

test("the 'ends' pill is a calendar fact", () => {
  assert.equal(daysLeft(ist("2026-12-24T10:00:00")), 9);
  assert.equal(endsLabel(ist("2026-12-24T10:00:00")), "Ends 2 Jan · 9 days left");
  assert.equal(endsLabel(ist("2027-01-01T10:00:00")), "Ends tomorrow, 2 Jan");
  assert.equal(endsLabel(ist("2027-01-02T10:00:00")), "Last day today");
  assert.equal(endsLabel(ist("2027-01-03T10:00:00")), "Ended 2 Jan");
  assert.match(page, /id="ends">Ends 2 Jan</);
});

test("every Stranger Meet surface says 18+, our own app, paid to send, meet in public", () => {
  for (const fact of ["18+ only", "our own app", "Sending messages is paid", "Meet in public places"]) assert.ok(DISCLOSURE.includes(fact));
  const disclosures = page.match(/<p class="disclose[^"]*">([^<]+)<\/p>/g) ?? [];
  assert.equal(disclosures.length, 2, "hero and closing");
  for (const line of disclosures) assert.ok(line.includes(DISCLOSURE));
  const closed = closeStrangerMeet(page, ist("2027-01-03T00:00:00"));
  assert.match(visible(closed), /18\+ only · Paire is our own app · Free to join · Sending messages is paid · Meet in public places/);
  for (const svg of ["og.svg", "og-christmas.svg"]) {
    const card = read(`site/stranger-meet/${svg}`);
    assert.match(card, /18\+/); assert.match(card, /Our own app · Sending messages is paid · Meet in public places/);
  }
  const all = JSON.stringify([EDITIONS, STANDARD, MEET_SHARE_CARDS]);
  assert.doesNotMatch(all, /guarantee|verified|\bevent\b|hosted|\b\d[\d,]*\+?\s*(?:members|people|singles|users)\b/i);
  assert.doesNotMatch(all, /\bAI\b/);
});

test("the build stamps today's edition and writes one noindex share page per edition with its own card", () => {
  assert.match(stampStrangerMeetEdition(page, ist("2026-12-25T10:00:00")), /data-meet="open" data-edition="christmas"/);
  assert.match(stampStrangerMeetEdition(page, ist("2026-12-31T10:00:00")), /data-meet="open" data-edition="newyear"/);
  const closed = closeStrangerMeet(page, ist("2027-01-03T00:00:00"));
  assert.equal(stampStrangerMeetEdition(closed, ist("2027-01-03T00:00:00")), closed);
  const built = page.split("%SITE_URL%").join("https://www.paire.in");
  const xmas = strangerMeetEditionPage(built, "christmas");
  assert.match(xmas, /<meta name="robots" content="noindex,follow,max-image-preview:large">/);
  assert.match(xmas, /<link rel="canonical" href="https:\/\/www\.paire\.in\/stranger-meet\/">/);
  assert.match(xmas, /<meta property="og:url" content="https:\/\/www\.paire\.in\/stranger-meet\/christmas\/">/);
  assert.match(xmas, /<meta property="og:image" content="https:\/\/www\.paire\.in\/stranger-meet\/og-christmas\.png">/);
  assert.match(xmas, /<meta name="twitter:image" content="https:\/\/www\.paire\.in\/stranger-meet\/og-christmas\.png">/);
  assert.match(xmas, /<meta property="og:title" content="Stranger Meet: Christmas days on Paire">/);
  assert.ok(existsSync(resolve(web, "site/stranger-meet/og-christmas.png")));
  const ny = strangerMeetEditionPage(built, "newyear");
  assert.match(ny, /og:url" content="https:\/\/www\.paire\.in\/stranger-meet\/new-year\/"/);
  assert.match(ny, /og:image" content="https:\/\/www\.paire\.in\/stranger-meet\/og\.png"/);
  const after = strangerMeetEditionPage(closed, "christmas");
  assert.match(after, /noindex/); assert.doesNotMatch(after, /og-christmas/);
  assert.throws(() => strangerMeetEditionPage(built, "diwali"));
  assert.match(read("scripts/build.mjs"), /\["newyear", "new-year"\]/);
});
