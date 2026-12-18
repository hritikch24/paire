import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mix, score, sharedResult, shareLink, validateQuiz } from "../site/lab/quiz-core.mjs";
import love from "../site/love-language-quiz/quiz.mjs";
import texting from "../site/texting-style-quiz/quiz.mjs";

const web = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(web, path), "utf8");
const QUIZZES = { "love-language-quiz": love, "texting-style-quiz": texting };

test("both quizzes are well formed: one option per result type in every question", () => {
  for (const [slug, quiz] of Object.entries(QUIZZES)) {
    assert.deepEqual(validateQuiz(quiz), [], slug);
    assert.equal(quiz.path, `/${slug}/`);
    assert.equal(quiz.questions.length, 8, slug);
    assert.match(quiz.app, new RegExp(`^/app/\\?utm_source=${slug}$`));
  }
});

test("every result is reachable and a tie goes to the most recent leader", () => {
  for (const quiz of Object.values(QUIZZES)) {
    for (const key of Object.keys(quiz.types)) {
      const picks = quiz.questions.map((question) => question.a.findIndex((option) => option[2] === key));
      const result = score(quiz, picks);
      assert.equal(result.key, key);
      assert.equal(result.mix[0].share, 100);
    }
  }
  const keys = Object.keys(love.types);
  // Four each for the first two types: the type picked last wins.
  const pickOf = (q, key) => love.questions[q].a.findIndex((option) => option[2] === key);
  const picks = love.questions.map((_, q) => pickOf(q, q % 2 ? keys[0] : keys[1]));
  assert.equal(score(love, picks).key, keys[0]);
  const tie = score(love, love.questions.map((_, q) => pickOf(q, q % 2 ? keys[1] : keys[0])));
  assert.equal(tie.key, keys[1]);
  assert.equal(tie.mix[0].key, keys[1], "the mix leads with the result shown");
});

test("mix is in whole percent, largest first, and always adds up to 100", () => {
  assert.deepEqual(mix({ a: 1, b: 5, c: 2 }), [{ key: "b", share: 63 }, { key: "c", share: 25 }, { key: "a", share: 12 }]);
  assert.deepEqual(mix({ a: 3, b: 3, c: 2 }), [{ key: "a", share: 38 }, { key: "b", share: 37 }, { key: "c", share: 25 }]);
  assert.deepEqual(mix({ a: 3, b: 3, c: 2 }, "b"), [{ key: "b", share: 38 }, { key: "a", share: 37 }, { key: "c", share: 25 }]);
  for (const totals of [{ a: 1, b: 1, c: 1 }, { a: 1, b: 2, c: 4, d: 1 }, { a: 7, b: 0, c: 1 }]) {
    assert.equal(mix(totals).reduce((total, row) => total + row.share, 0), 100);
  }
  assert.deepEqual(mix({ a: 0, b: 0 }), [{ key: "a", share: 0 }, { key: "b", share: 0 }]);
});

test("shared links carry only a known result key", () => {
  assert.equal(sharedResult(love, "?r=time&utm_source=quiz_share"), "time");
  for (const bad of ["", "?r=", "?r=nope", "?r=constructor", "?r=__proto__", "?r=toString"]) assert.equal(sharedResult(love, bad), null, bad);
  assert.equal(shareLink(texting, "https://www.paire.in", "voice"), "https://www.paire.in/texting-style-quiz/?r=voice&utm_source=quiz_share");
});

test("result copy stays short, kind and free of contact details", () => {
  for (const quiz of Object.values(QUIZZES)) {
    for (const type of Object.values(quiz.types)) {
      assert.ok(type.profile.length <= 80, type.profile);
      for (const text of [type.line, type.profile, ...type.facts.flat()]) {
        assert.doesNotMatch(text, /@|https?:|\d{10}|—/, text);
      }
    }
    assert.ok(quiz.shareText(Object.values(quiz.types)[0]).length < 120);
  }
});

test("quiz pages: one H1, canonical, share image, FAQ that matches its structured data, honest notes", () => {
  for (const slug of Object.keys(QUIZZES)) {
    const html = read(`site/${slug}/index.html`);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, slug);
    assert.match(html, new RegExp(`<link rel="canonical" href="%SITE_URL%/${slug}/">`));
    assert.match(html, new RegExp(`og:image" content="%SITE_URL%/${slug}/og.png"`));
    assert.ok(existsSync(resolve(web, `site/${slug}/og.png`)), slug);
    assert.match(html, /href="\/labs\.css"/);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const faq = ld.find((item) => item["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.length, (html.match(/<details>/g) ?? []).length, slug);
    assert.match(html, /not a scientific test/);
    assert.match(html, /each sender needs Plus or Unlimited Chat to send messages/);
    assert.match(html, /For adults 18\+/);
  }
  const love = read("site/love-language-quiz/index.html");
  assert.match(love, /Gary Chapman’s book The 5 Love Languages/);
  assert.match(love, /isn’t the book’s official assessment and isn’t connected with the author or publisher/);
});

test("quiz scripts send only step names, and only steps the server accepts", () => {
  const metrics = read("../../firebase/functions/src/lib/metrics.ts");
  const runner = read("site/lab/quiz.mjs");
  const steps = new Set([...runner.matchAll(/track\("([a-z_]+)"\)/g)].map((m) => m[1]));
  assert.ok(steps.size >= 4);
  for (const source of [runner, read("site/lab/quiz-core.mjs")]) {
    assert.doesNotMatch(source, /sendBeacon|fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML|insertAdjacentHTML/);
  }
  for (const slug of Object.keys(QUIZZES)) {
    const app = read(`site/${slug}/app.mjs`);
    assert.equal((app.match(/sendBeacon/g) ?? []).length, 1, slug);
    assert.match(app, new RegExp(`JSON\\.stringify\\(\\{ p: "/${slug}/", e \\}\\)`));
    assert.doesNotMatch(app, /fetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML/);
    const allowed = metrics.match(new RegExp(`"${slug}": \\[([^\\]]+)\\]`))?.[1] ?? "";
    for (const step of [...steps, "quiz_app_opened"]) assert.match(allowed, new RegExp(`"${step}"`), `${slug} ${step}`);
  }
});
