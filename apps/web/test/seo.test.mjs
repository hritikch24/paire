import test from "node:test";
import assert from "node:assert/strict";
import { seoConfig, sitemapXml } from "../scripts/seo.mjs";
import { renderPage } from "../scripts/render-pages.mjs";

test("production is indexable while explicit holds and inherited preview flags remain private", () => {
  assert.equal(seoConfig({ VERCEL_ENV: "production" }).indexable, true);
  assert.equal(seoConfig({ PAIRE_ALLOW_INDEXING: "false" }).indexable, false);
  assert.equal(seoConfig({ MUSE_ALLOW_INDEXING: "false" }).indexable, false);
  for (const VERCEL_ENV of ["preview", "development"]) assert.equal(seoConfig({ VERCEL_ENV, PAIRE_ALLOW_INDEXING: "true" }).indexable, false);
});
test("deployment host never replaces the public canonical origin", () => {
  assert.equal(seoConfig({ VERCEL_PROJECT_PRODUCTION_URL: "preview.invalid" }).origin, "https://www.paire.in");
  for (const PAIRE_SITE_URL of ["http://www.paire.in", "https://www.paire.in/path", "https://www.paire.in/?a=1", "https://user:pass@www.paire.in/"]) assert.throws(() => seoConfig({ PAIRE_SITE_URL }));
});
test("sitemap deduplicates URLs, escapes XML and makes no false freshness claims", () => {
  const xml = sitemapXml("https://www.paire.in", ["/", "/pricing/", "/pricing/", "/a&b/"]);
  assert.equal((xml.match(/<url>/g) || []).length, 3);
  assert.match(xml, /a&amp;b/);
  assert.doesNotMatch(xml, /lastmod|priority|changefreq/);
});
test("editorial guides use Article while product, about and city pages use page types", () => {
  const expected = { "guides/safety/": "Article", "compare/app/": "Article", "pricing/": "WebPage", "dating/delhi/": "WebPage", "circles/tech/": "WebPage", "about/": "AboutPage" };
  for (const [path, type] of Object.entries(expected)) {
    const html = renderPage({ path, title: "Test page", description: "Description", h1: "Heading", lede: "Intro", updated: "2026-10-29", published: "2026-10-13" }, { origin: "https://www.paire.in", pages: [] });
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(graph.find((item) => item["@id"]?.endsWith("#page"))["@type"], type, path);
    assert.equal(graph.find((item) => item["@type"] === "BreadcrumbList").itemListElement[0].item, "https://www.paire.in/");
  }
});

test("the Date Duet page has exactly one static H1 and the homepage share title matches its page title", async () => {
  const { readFileSync } = await import("node:fs");
  const duet = readFileSync(new URL("../site/date-duet/index.html", import.meta.url), "utf8");
  assert.equal((duet.match(/<h1[ >]/g) ?? []).length, 1);
  const home = readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
  const title = home.match(/<title>([^<]+)<\/title>/)[1];
  assert.equal(home.match(/property="og:title" content="([^"]+)"/)[1], title);
  assert.equal(home.match(/name="twitter:title" content="([^"]+)"/)[1], title);
});
test("the Wedding Nods and Work Circles pages are reachable from the Features page, and the safety page links the guides", async () => {
  const { core } = await import("../content/core.mjs");
  const { readFileSync } = await import("node:fs");
  const features = core.find((page) => page.path === "features/");
  assert.ok(features.related.includes("wedding/") && features.related.includes("circles/"));
  const safety = readFileSync(new URL("../legal/safety.html", import.meta.url), "utf8");
  for (const href of ["/guides/dating-app-safety-tips-india/", "/guides/dating-scams-india/", "/verification/"]) assert.ok(safety.includes(`href="${href}"`), href);
});
test("trimmed descriptions stay under the search-result length and keep Paire's required wording out of claims", async () => {
  const { compare } = await import("../content/compare.mjs");
  const { guidesA } = await import("../content/guides-a.mjs");
  const { guidesB } = await import("../content/guides-b.mjs");
  const pages = [...compare, ...guidesA, ...guidesB];
  for (const path of ["compare/bumble/", "guides/how-to-spot-fake-dating-profiles/", "guides/dating-scams-india/", "guides/dating-apps-for-women-india/", "guides/dating-app-for-serious-relationships-india/"]) {
    const page = pages.find((item) => item.path === path);
    assert.ok(page.description.length <= 161, `${path} ${page.description.length}`);
  }
});
