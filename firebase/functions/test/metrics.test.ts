import { deviceKey, istDay, isBot, pageKey, sourceKey, TOOL_EVENTS, toolEvent } from "../src/lib/metrics";
import { SITE_PAGES } from "../src/lib/sitePages";

describe("anonymous visit counting", () => {
  test("only known pages become keys", () => {
    expect(pageKey("/")).toBe("home");
    expect(pageKey("/app/chat/123")).toBe("app");
    expect(pageKey("/diwali-together")).toBe("diwali-together");
    expect(pageKey("/diwali-together/#v=chai&d=2026-11-08&c=Pune")).toBe("diwali-together");
    expect(pageKey("/garba-nights")).toBe("garba-nights");
    expect(pageKey("/stranger-meet/?utm_source=page-share&utm_campaign=stranger-meet-2026")).toBe("stranger-meet");
    expect(pageKey("/auth/action/?mode=x")).toBe("auth-action");
    expect(pageKey("/wp-admin.php")).toBe("other");
    expect(pageKey(42)).toBe("other");
  });

  test("sources: ad tags, known sites, other sites, direct", () => {
    expect(sourceKey({ utm: "Insta_Reel1" })).toBe("utm_insta_reel1");
    expect(sourceKey({ utm: "bad value!", fbclid: "x" })).toBe("facebook-ad");
    expect(sourceKey({ referrer: "https://l.instagram.com/?u=x" })).toBe("instagram");
    expect(sourceKey({ referrer: "https://www.google.co.in/" })).toBe("google");
    expect(sourceKey({ referrer: "https://www.paire.in/garba-nights/" })).toBe("direct");
    expect(sourceKey({ referrer: "https://someblog.example/" })).toBe("other-sites");
    expect(sourceKey({})).toBe("direct");
  });

  test("bots are skipped and devices grouped; days are India's", () => {
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBot(undefined)).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe(false);
    expect(deviceKey("Mozilla/5.0 (Linux; Android 15) Mobile")).toBe("phone");
    expect(deviceKey("Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0)")).toBe("computer");
    expect(istDay(Date.parse("2026-10-13T19:00:00Z"))).toBe("2026-10-14");
  });

  test("every generated site page gets its own key; unknown paths stay other", () => {
    expect(pageKey("/compare/tinder/")).toBe("compare-tinder");
    expect(pageKey("/pricing?utm_source=x")).toBe("pricing");
    expect(pageKey("/dating-bio/")).toBe("dating-bio");
    expect(pageKey("/compare/tinder/extra/")).toBe("other");
    expect(pageKey("/pricing/../../admin/")).toBe("other");
    expect(pageKey("/c/fix-your-bio/")).toBe("campaign");
    expect(pageKey("/c/winter-first-dates-delhi/?utm_source=x")).toBe("campaign");
    expect(pageKey("/c/Bad_Slug/")).toBe("other");
    expect(pageKey("/c/fix/extra/")).toBe("other");
    for (const path of SITE_PAGES) {
      expect(path).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*\/$/);
      expect(pageKey(`/${path}`)).not.toBe("other");
    }
    expect(SITE_PAGES.length).toBeLessThan(400);
  });

  test("tool events: only listed page and event pairs count", () => {
    expect(toolEvent("vibe-quiz", "quiz_completed")).toBe("quiz_completed");
    expect(toolEvent("dating-bio", "bio_checked")).toBe("bio_checked");
    expect(toolEvent("dating-bio", "quiz_completed")).toBeUndefined();
    expect(toolEvent("pricing", "bio_checked")).toBeUndefined();
    expect(toolEvent("vibe-quiz", { e: 1 })).toBeUndefined();
    expect(toolEvent("campaign", "campaign_cta_clicked")).toBe("campaign_cta_clicked");
    expect(toolEvent("campaign", "bio_checked")).toBeUndefined();
    expect(toolEvent("stranger-meet", "meet_app_opened")).toBe("meet_app_opened");
    expect(toolEvent("stranger-meet", "meet_shared")).toBe("meet_shared");
    expect(toolEvent("stranger-meet", "bio_checked")).toBeUndefined();
    expect(toolEvent("home", "page_app_opened")).toBe("page_app_opened");
    expect(toolEvent(pageKey("/guides/first-message-examples/"), "page_app_opened")).toBe("page_app_opened");
    expect(toolEvent("pricing", "page_app_opened")).toBe("page_app_opened");
    expect(toolEvent("other", "page_app_opened")).toBeUndefined();
    expect(toolEvent("pricing", "quiz_completed")).toBeUndefined();
    for (const events of Object.values(TOOL_EVENTS)) for (const event of events) expect(event).toMatch(/^[a-z_]{3,30}$/);
  });
});
