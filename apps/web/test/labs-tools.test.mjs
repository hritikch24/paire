import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { DECK_IDS, DECKS, readLink, shareLink, shuffled } from "../site/conversation-cards/core.mjs";
import { CITIES, IDEAS, ideasText, INTERESTS, pickIdeas, SAFETY } from "../site/date-ideas/core.mjs";
import { sitePages } from "../scripts/site-pages.mjs";

const web = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(web, path), "utf8");

test("conversation cards: eight decks of eight unique questions", () => {
  assert.equal(DECK_IDS.length, 8);
  const all = new Set();
  for (const id of DECK_IDS) {
    assert.equal(DECKS[id].cards.length, 8, id);
    for (const card of DECKS[id].cards) { assert.ok(card.endsWith("?"), card); all.add(card); }
  }
  assert.equal(all.size, 64);
});

test("conversation cards: the same seed gives the same order; shuffles keep every card", () => {
  const cards = DECKS.food.cards;
  assert.deepEqual(shuffled(cards, 42), shuffled(cards, 42));
  assert.notDeepEqual(shuffled(cards, 42), shuffled(cards, 7));
  assert.deepEqual([...shuffled(cards, 42)].sort(), [...cards].sort());
});

test("conversation cards: links carry only a known deck and a bounded number", () => {
  assert.deepEqual(readLink("?deck=food&seed=12"), { deck: "food", seed: 12 });
  assert.deepEqual(readLink("?deck=<script>&seed=-1"), { deck: null, seed: null });
  assert.deepEqual(readLink("?deck=values&seed=99999999"), { deck: "values", seed: null });
  assert.equal(shareLink("https://www.paire.in", "travel", 5), "https://www.paire.in/conversation-cards/?deck=travel&seed=5&utm_source=cards_share");
  assert.throws(() => shareLink("https://www.paire.in", "nope", 5));
});

test("date ideas: hard filters are never broken", () => {
  for (const budget of ["free", "low", "flex"]) {
    for (const setting of ["indoor", "outdoor", "either"]) {
      for (const time of ["day", "evening", "either"]) {
        for (const lowWalk of [false, true]) {
          for (const quiet of [false, true]) {
            for (const idea of pickIdeas({ budget, setting, time, lowWalk, quiet, interests: ["food"] }, 50)) {
              if (budget === "free") assert.equal(idea.cost, "free");
              if (budget === "low") assert.ok(["free", "low"].includes(idea.cost));
              if (setting !== "either") assert.equal(idea.setting, setting);
              if (time !== "either") assert.ok(idea.time === "either" || idea.time === time);
              if (lowWalk) assert.ok(idea.lowWalk);
              if (quiet) assert.ok(idea.quiet);
            }
          }
        }
      }
    }
  }
});

test("date ideas: interests change the order, defaults give five ideas", () => {
  assert.equal(pickIdeas().length, 5);
  assert.ok(pickIdeas({ interests: ["games"] })[0].tags.includes("games"));
  assert.ok(pickIdeas({ interests: ["culture"] })[0].tags.includes("culture"));
  assert.ok(pickIdeas({ interests: ["not-real"] }).length > 0);
});

test("date ideas: no named venues, prices or partnerships; links and city pages are real", () => {
  const pages = new Set(sitePages());
  for (const place of CITIES) {
    assert.ok(place.note.length > 20, place.id);
    if (place.page) assert.ok(pages.has(place.page), place.page);
  }
  const ids = new Set(IDEAS.map((idea) => idea.id));
  assert.equal(ids.size, IDEAS.length);
  const duet = read("site/date-duet/core.mjs");
  for (const idea of IDEAS) {
    assert.doesNotMatch(`${idea.title} ${idea.detail}`, /₹|\d{2,}|partner(ed|ship)|official|guaranteed/i, idea.id);
    for (const tag of idea.tags) assert.ok(INTERESTS.some((item) => item.id === tag), `${idea.id}: ${tag}`);
    if (idea.duet) assert.match(duet, new RegExp(`id:'${idea.duet}'`), idea.id);
  }
  const text = ideasText(pickIdeas(), "delhi");
  assert.match(text, /for Delhi/);
  assert.match(text, /public place/);
  assert.ok(SAFETY.length >= 3);
});

test("new tool pages: one H1, canonical, share image, FAQ, and only step names are sent", () => {
  for (const page of ["conversation-cards", "date-ideas", "dating-bio", "vibe-quiz", "vouch", "love-language-quiz", "texting-style-quiz", "pitch-a-friend", "me-vs-family"]) {
    const html = read(`site/${page}/index.html`);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, page);
    assert.match(html, new RegExp(`<link rel="canonical" href="%SITE_URL%/${page}/">`), page);
    assert.match(html, new RegExp(`og:image" content="%SITE_URL%/${page}/og.png"`), page);
    assert.ok(existsSync(resolve(web, `site/${page}/og.png`)), page);
  }
  for (const page of ["conversation-cards", "date-ideas", "vouch"]) {
    const html = read(`site/${page}/index.html`);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /href="\/labs\.css"/);
    const app = read(`site/${page}/app.mjs`);
    assert.equal((app.match(/sendBeacon/g) ?? []).length, 1, page);
    assert.match(app, new RegExp(`JSON\\.stringify\\(\\{ p: "/${page}/", e \\}\\)`), page);
    assert.doesNotMatch(app, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML/, page);
  }
});
