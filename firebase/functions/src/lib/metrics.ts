/**
 * Anonymous visit counting for www.paire.in: no cookies, no IP addresses, no
 * user IDs. A page view adds 1 to today's totals by page, source and device; the
 * browser itself says whether it's its first visit today (localStorage).
 */
import { SITE_PAGES } from "./sitePages";

export const METRICS_SHARDS = 10;

/** India's calendar day, "2026-10-13". */
export const istDay = (now = Date.now()) => new Date(now + 5.5 * 3_600_000).toISOString().slice(0, 10);

export const DUET_EVENTS = ["duet_started", "duet_created", "duet_shared", "duet_compared", "duet_downloaded", "duet_app_opened"] as const;

/**
 * Anonymous action counts for the free no-sign-up tools, by page key. Nothing about
 * what a visitor typed or chose is ever sent: only which step happened.
 */
export const TOOL_EVENTS: Readonly<Record<string, readonly string[]>> = {
  "vibe-quiz": ["quiz_started", "quiz_completed", "quiz_shared", "quiz_app_opened"],
  "dating-bio": ["bio_checked", "bio_example_copied", "bio_prompt_copied", "bio_shared", "bio_app_opened"],
  "conversation-cards": ["cards_started", "cards_completed", "cards_shared", "cards_duet_opened", "cards_app_opened"],
  "date-ideas": ["ideas_generated", "ideas_copied", "ideas_shared", "ideas_duet_opened", "ideas_app_opened"],
  vouch: ["vouch_created", "vouch_copied", "vouch_shared", "vouch_app_opened"],
  "love-language-quiz": ["quiz_started", "quiz_completed", "quiz_line_copied", "quiz_shared", "quiz_app_opened"],
  "texting-style-quiz": ["quiz_started", "quiz_completed", "quiz_line_copied", "quiz_shared", "quiz_app_opened"],
  "stranger-meet": ["meet_app_opened", "meet_shared"],
  "pitch-a-friend": ["pitch_view", "pitch_consent_ok", "pitch_generated", "pitch_share_native", "pitch_share_download", "pitch_share_copy", "pitch_cta_click"],
  "me-vs-family": ["family_start", "family_link_sent", "family_parent_done", "family_result_shared", "family_cta_click"],
  campaign: ["campaign_cta_clicked", "campaign_app_opened"]
};

/** Campaign landing pages (/c/<slug>/) share one page key; the campaign is the link tag. */
const CAMPAIGN_PATH = /^\/c\/[a-z0-9][a-z0-9-]{1,38}[a-z0-9]\/$/;

/** A tap on any "Open Paire" link from the home page or a generated content page (guides, cities…). */
export const PAGE_APP_OPENED = "page_app_opened";
let contentKeys: Set<string> | undefined;
const isContentPage = (page: string) => (contentKeys ??= new Set(["home", ...SITE_PAGES.map((path) => pageKey(`/${path}`))])).has(page);

/** Event name for a tool page, or undefined when the pair isn't on the list. */
export function toolEvent(page: string, event: unknown): string | undefined {
  if (typeof event !== "string") return undefined;
  if (TOOL_EVENTS[page]?.includes(event)) return event;
  return event === PAGE_APP_OPENED && isContentPage(page) ? event : undefined;
}

const PAGES = ["/date-duet/", "/circles/", "/vibe-quiz/", "/", "/app/", "/diwali-together/", "/stranger-meet/", "/garba-nights/", "/privacy/", "/terms/", "/safety/", "/community-guidelines/", "/refunds/", "/contact/", "/delete-account/", "/auth/action/"];

/** Known pages only (Firestore map keys can't hold "/" or "."). */
export function pageKey(path: unknown): string {
  if (typeof path !== "string") return "other";
  const clean = path.split(/[?#]/)[0].replace(/\/?$/, "/");
  if (CAMPAIGN_PATH.test(clean)) return "campaign";
  const page = clean.startsWith("/app/") ? "/app/" : PAGES.includes(clean) || SITE_PAGES.includes(clean.slice(1)) ? clean : "other";
  return page === "/" ? "home" : page.replace(/^\/|\/$/g, "").replace(/\//g, "-");
}

const KNOWN_REFERRERS: Array<[RegExp, string]> = [
  [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)facebook\.com$|(^|\.)fb\.com$|^l\.facebook\.com$/, "facebook"],
  [/(^|\.)google\./, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)youtube\.com$/, "youtube"],
  [/(^|\.)t\.co$|(^|\.)twitter\.com$|(^|\.)x\.com$/, "x"], [/(^|\.)linkedin\.com$|lnkd\.in$/, "linkedin"],
  [/(^|\.)whatsapp\.(com|net)$|wa\.me$/, "whatsapp"], [/(^|\.)reddit\.com$/, "reddit"], [/(^|\.)chatgpt\.com$|openai\.com$/, "chatgpt"],
  [/(^|\.)perplexity\.ai$/, "perplexity"], [/(^|\.)snapchat\.com$/, "snapchat"], [/(^|\.)sharechat\.com$/, "sharechat"]
];

/** Where the visit came from: an ad tag, a known site, another site, or direct. */
export function sourceKey(input: { utm?: unknown; referrer?: unknown; fbclid?: unknown; gclid?: unknown }): string {
  if (typeof input.utm === "string" && /^[a-zA-Z0-9_-]{1,30}$/.test(input.utm)) return `utm_${input.utm.toLowerCase()}`;
  if (input.fbclid) return "facebook-ad";
  if (input.gclid) return "google-ad";
  if (typeof input.referrer !== "string" || !input.referrer) return "direct";
  let host: string;
  try { host = new URL(input.referrer).hostname.toLowerCase(); } catch { return "direct"; }
  if (/(^|\.)paire\.in$|vercel\.app$/.test(host)) return "direct";
  const known = KNOWN_REFERRERS.find(([pattern]) => pattern.test(host));
  return known ? known[1] : "other-sites";
}

export const isBot = (userAgent: unknown) =>
  typeof userAgent !== "string" || !userAgent || /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|python|curl|wget|httpclient/i.test(userAgent);

export const deviceKey = (userAgent: string) => (/mobile|android|iphone|ipod/i.test(userAgent) ? "phone" : /ipad|tablet/i.test(userAgent) ? "tablet" : "computer");
