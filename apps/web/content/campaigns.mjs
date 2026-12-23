/**
 * Campaign landing pages at /c/<slug>/.
 *
 * The marketing agent proposes a campaign by adding one entry to `campaigns`. The web
 * tests run `validateCampaign` on every entry (wrong tool, unsupported feature, bad
 * dates, external links or banned claims fail the build). A normal deploy then
 * publishes it. Pages are noindex and kept out of the sitemap so near-identical
 * campaign pages never compete with the real pages in search.
 *
 * Fields:
 *   slug         a-z, 0-9 and hyphens, 3-40 characters; the page is /c/<slug>/
 *   status       "draft" (not built), "live" or "ended" (built, shows an ended notice)
 *   start, end   "YYYY-MM-DD" in India time; end may be null for no end date
 *   headline     at most 70 characters; description at most 160
 *   points       up to 3 short lines (at most 120 characters each)
 *   tool         a key of TOOLS: the main call to action
 *   feature      a key of FEATURES: one approved product fact shown on the page
 *   city         null or a key of CITY_PAGES
 *   ref          the link tag (utm_source) for page views and links, 1-30 of [A-Za-z0-9_-]
 *   image        null (uses the tool's share image) or a file in apps/web/site/c/images/
 */

export const TOOLS = {
  "date-duet": { path: "/date-duet/", cta: "Make a Date Duet", image: "/date-duet/og.png" },
  "vibe-quiz": { path: "/vibe-quiz/", cta: "Take the vibe quiz", image: "/vibe-quiz/og.png" },
  "dating-bio": { path: "/dating-bio/", cta: "Check my bio", image: "/dating-bio/og.png" },
  "conversation-cards": { path: "/conversation-cards/", cta: "Open the conversation cards", image: "/conversation-cards/og.png" },
  "date-ideas": { path: "/date-ideas/", cta: "Get first-date ideas", image: "/date-ideas/og.png" },
  vouch: { path: "/vouch/", cta: "Vouch for a friend", image: "/vouch/og.png" },
  "love-language-quiz": { path: "/love-language-quiz/", cta: "Take the love language quiz", image: "/love-language-quiz/og.png" },
  "texting-style-quiz": { path: "/texting-style-quiz/", cta: "Take the texting style quiz", image: "/texting-style-quiz/og.png" }
};

/** Only features that are live, worded as in docs/growth/PRODUCT_FACTS.md. */
export const FEATURES = {
  sparks: "Every like on Paire can carry a short note, and notes are screened before they're delivered.",
  "women-first": "Free controls for everyone: notes-only likes, “I'll message first”, incognito, and private photos until you match.",
  "vibe-first": "Vibe First shows someone's interests and answers before their photos.",
  duos: "Duos lets you team up with a friend and match with another pair for a double date.",
  trust: "Members confirm their email, there's no caste field, and your exact location is never shown.",
  "indians-abroad": "Paire launched in India. Indians abroad can join and see members across India; nearby matches abroad aren't promised."
};

export const CITY_PAGES = {
  delhi: { label: "Delhi", page: "dating/delhi/" },
  gurugram: { label: "Gurugram", page: "dating/gurugram/" },
  noida: { label: "Noida", page: "dating/noida/" },
  faridabad: { label: "Faridabad", page: "dating/faridabad/" },
  ghaziabad: { label: "Ghaziabad", page: "dating/ghaziabad/" },
  mumbai: { label: "Mumbai", page: "dating/mumbai/" },
  bengaluru: { label: "Bengaluru", page: "dating/bengaluru/" },
  pune: { label: "Pune", page: "dating/pune/" },
  hyderabad: { label: "Hyderabad", page: "dating/hyderabad/" },
  chennai: { label: "Chennai", page: "dating/chennai/" },
  kolkata: { label: "Kolkata", page: "dating/kolkata/" },
  ahmedabad: { label: "Ahmedabad", page: "dating/ahmedabad/" },
  jaipur: { label: "Jaipur", page: "dating/jaipur/" }
};

/** Shown on every campaign page (registry must_disclose). */
export const DISCLOSURE = "Paire is our own app, for adults 18+. Joining and matching are free; to send messages, each sender needs Plus or Unlimited Chat. Meet in public places.";

/** Claims Paire must never make (shared with the growth page tests). */
export const BANNED = [
  /\b\d[\d,.]*\s*(k|lakh|million)?\s*(members|users|singles|matches|couples)\b/i,
  /as seen (in|on)/i, /testimonial/i, /success stor/i, /all profiles (are )?verified/i, /verified profiles/i,
  /\b(we|Paire) guarantees?\b|\bguaranteed\b/i, /\bEptura\b/i, /extra-?marital|affair|cheat/i,
  /\bfree (messages|messaging|chat)\b/i, /\b(hurry|last chance|only \d+ left)\b/i, /\bhosted? (event|meetup)s?\b/i
];

export const campaigns = [
  {
    slug: "fix-your-bio",
    status: "live",
    start: "2026-12-18",
    end: null,
    headline: "Your dating bio, checked in a few seconds",
    description: "Six writing tips and a safety check for your dating bio, with examples in English and Hinglish. Free, and nothing you type leaves your browser.",
    points: [
      "See what to add, cut or swap, with a reason for each tip.",
      "Get a warning if your bio shows a phone number, handle or UPI ID.",
      "Borrow ideas from example bios, prompts and first messages."
    ],
    tool: "dating-bio",
    feature: "sparks",
    city: null,
    ref: "c_fix_your_bio",
    image: null
  },
  {
    slug: "winter-first-dates-delhi",
    status: "live",
    start: "2026-12-20",
    end: "2027-01-02",
    headline: "Winter first-date ideas for Delhi",
    description: "Public, low-pressure first-date ideas for the holidays, filtered by budget, indoors or outdoors, and time of day. Free, no sign-up.",
    points: [
      "Cosy indoor ideas for cold or smoggy days.",
      "Daytime plans with a natural end time.",
      "Plan it together with Date Duet."
    ],
    tool: "date-ideas",
    feature: "women-first",
    city: "delhi",
    ref: "c_winter_delhi",
    image: null
  }
];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (value) => DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);

/** Returns a list of problems; an empty list means the campaign can be published. */
export function validateCampaign(c, { imageExists = () => true } = {}) {
  const errors = [];
  if (!c || typeof c !== "object") return ["not an object"];
  if (!/^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/.test(c.slug ?? "")) errors.push("slug: 3-40 of a-z, 0-9, hyphen");
  if (!["draft", "live", "ended"].includes(c.status)) errors.push("status: draft, live or ended");
  if (!validDate(c.start ?? "")) errors.push("start: YYYY-MM-DD");
  if (c.end !== null && (!validDate(c.end ?? "") || c.end < c.start)) errors.push("end: null or a date on or after start");
  if (typeof c.headline !== "string" || c.headline.length < 10 || c.headline.length > 70) errors.push("headline: 10-70 characters");
  if (typeof c.description !== "string" || c.description.length < 30 || c.description.length > 160) errors.push("description: 30-160 characters");
  if (!Array.isArray(c.points) || c.points.length > 3 || c.points.some((p) => typeof p !== "string" || !p || p.length > 120)) errors.push("points: up to 3 lines of at most 120 characters");
  if (!Object.hasOwn(TOOLS, c.tool ?? "")) errors.push(`tool: one of ${Object.keys(TOOLS).join(", ")}`);
  if (!Object.hasOwn(FEATURES, c.feature ?? "")) errors.push(`feature: one of ${Object.keys(FEATURES).join(", ")}`);
  if (c.city !== null && !Object.hasOwn(CITY_PAGES, c.city ?? "")) errors.push("city: null or a known city");
  if (!/^[A-Za-z0-9_-]{1,30}$/.test(c.ref ?? "")) errors.push("ref: 1-30 of A-Z a-z 0-9 _ -");
  if (c.image !== null && (!/^[a-z0-9-]+\.(png|jpg|webp)$/.test(c.image ?? "") || !imageExists(c.image))) errors.push("image: null or a file in apps/web/site/c/images/");
  const copy = [c.headline, c.description, ...(Array.isArray(c.points) ? c.points : [])].join(" ");
  for (const pattern of BANNED) if (pattern.test(copy)) errors.push(`copy: banned claim ${pattern}`);
  if (/<|>|https?:/i.test(copy)) errors.push("copy: plain text only, no links or markup");
  return errors;
}

/** "upcoming", "running" or "ended" for an India-time day (YYYY-MM-DD). */
export function phase(c, today) {
  if (c.status === "ended" || (c.end && today > c.end)) return "ended";
  if (today < c.start) return "upcoming";
  return "running";
}
