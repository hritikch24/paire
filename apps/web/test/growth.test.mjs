import test from "node:test";
import assert from "node:assert/strict";
import { abroad, secondChances, trust } from "../content/growth.mjs";
import { core } from "../content/core.mjs";
import { compare } from "../content/compare.mjs";
import { cities } from "../content/cities.mjs";
import { guidesA } from "../content/guides-a.mjs";
import { guidesB } from "../content/guides-b.mjs";
import { workCircles } from "../content/work-circles.mjs";
import { weddingNods } from "../content/wedding-nods.mjs";
import { renderPage, stripHtml } from "../scripts/render-pages.mjs";

const growth = [...trust, ...abroad, ...secondChances];
const all = [...core, ...compare, ...cities, ...guidesA, ...guidesB, ...secondChances, ...workCircles, ...weddingNods, ...trust, ...abroad];
// Static pages that content may link to (see build.mjs `linkable` and the legal pages).
const staticPaths = ["safety/", "vibe-quiz/", "date-duet/", "privacy/", "terms/", "community-guidelines/", "delete-account/", "pricing/"];
const text = (page) => stripHtml([page.title, page.description, page.h1, page.lede, ...(page.summary ?? []), page.body, ...(page.faq ?? []).flat()].join("\n"));

test("growth release adds at most six unique, indexable pages", () => {
  assert.equal(growth.length, 6);
  const paths = all.map((page) => page.path);
  assert.equal(new Set(paths).size, paths.length, "no duplicate paths across the site");
  for (const key of ["title", "description", "h1"]) {
    const values = all.filter((page) => page.type !== "hub").map((page) => page[key]);
    assert.equal(new Set(values).size, values.length, `unique ${key}`);
  }
  for (const page of growth) {
    assert.ok(page.title.length <= 65, `${page.path} title ${page.title.length}`);
    assert.ok(page.description.length <= 161, `${page.path} description ${page.description.length}`);
    assert.ok(stripHtml(page.body).split(/\s+/).length >= 450, `${page.path} is substantive`);
    assert.ok(page.faq.length >= 4, `${page.path} answers real questions`);
  }
});

test("every internal link from the new pages points at a real page", () => {
  const known = new Set([...all.map((page) => page.path), ...staticPaths, "app/"]);
  for (const page of growth) {
    for (const path of page.related) assert.ok(known.has(path), `${page.path} related ${path}`);
    for (const [, href] of page.body.matchAll(/href="\/([^"#?]*)"/g)) assert.ok(known.has(href), `${page.path} links /${href}`);
  }
});

test("new pages keep Paire's claims honest", () => {
  const banned = [
    /\b\d[\d,.]*\s*(k|lakh|million)?\s*(members|users|singles|matches|couples)\b/i,
    /as seen (in|on)/i, /testimonial/i, /success stor/i, /all profiles (are )?verified/i, /verified profiles/i,
    /\b(we|Paire) guarantees?\b|\bguaranteed\s+(safe|safety|match)/i, /\bEptura\b/i, /Wedding Nods/i, /extra-?marital|affair|cheat/i
  ];
  for (const page of growth) {
    const body = text(page);
    for (const pattern of banned) assert.doesNotMatch(body, pattern, `${page.path} ${pattern}`);
    assert.match(body, /18 or older|18\+|18 and over/, `${page.path} says 18+`);
    assert.match(body, /Paire Plus|Unlimited Chat/, `${page.path} says sending is paid`);
    assert.match(body, /public place/, `${page.path} says meet in public`);
    assert.doesNotMatch(body, /₹\s?\d/, `${page.path} leaves prices to the pricing page`);
  }
  for (const page of abroad) {
    assert.match(text(page), /launched in India/, `${page.path} admits Paire is India-first`);
    assert.match(text(page), /can't promise|don't promise|cannot promise/, `${page.path} makes no nearby promise`);
  }
});

test("rendered pages carry canonical URLs, breadcrumbs and FAQ data that match the page", () => {
  const origin = "https://www.paire.in";
  for (const page of growth) {
    const html = renderPage(page, { origin, pages: all });
    assert.ok(html.includes(`<link rel="canonical" href="${origin}/${page.path}">`), page.path);
    assert.match(html, /<meta name="robots" content="index, follow/);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const faq = graph.find((item) => item["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.length, page.faq.length);
    for (const question of faq.mainEntity) assert.ok(html.includes(question.name.replace(/'/g, "&#39;")) || html.includes(question.name), question.name);
    const crumbs = graph.find((item) => item["@type"] === "BreadcrumbList").itemListElement;
    assert.equal(crumbs.at(-1).item, `${origin}/${page.path}`);
    assert.match(html, /href="\/trust\/">Trust &amp; privacy<\/a>/, "footer links the trust page");
    assert.match(html, /href="\/indians-abroad\/">Indians abroad<\/a>/, "footer links the abroad hub");
  }
  const guide = renderPage(secondChances[0], { origin, pages: all });
  assert.match(guide, /"@type":"Article"/);
});

test("the country pages each carry local facts only they have", () => {
  const facts = {
    "indians-abroad/uae/": [/1½ hours/, /999/, /Al Seef/],
    "indians-abroad/uk/": [/Report Fraud/, /7726/, /Belgrave Road/],
    "indians-abroad/usa/": [/ReportFraud\.ftc\.gov/, /ic3\.gov/, /Oak Tree Road/]
  };
  for (const [path, patterns] of Object.entries(facts)) {
    const page = abroad.find((item) => item.path === path);
    for (const pattern of patterns) assert.match(text(page), pattern, `${path} ${pattern}`);
    for (const [other, otherPatterns] of Object.entries(facts)) {
      if (other !== path) assert.doesNotMatch(page.body, otherPatterns[2], `${path} is not a copy of ${other}`);
    }
  }
});
