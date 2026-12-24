/**
 * Builds the Paire website for static hosting (Vercel or any CDN):
 *   /            marketing page (apps/web/site)
 *   /app/        the real Paire app, exported for the browser from apps/muse-mobile
 *   /privacy/ …  legal pages (apps/web/legal)
 *
 * Run from anywhere: `node apps/web/scripts/build.mjs`. Output: apps/web/dist.
 * The browser app talks to the same Firebase project as the phone app; set
 * EXPO_PUBLIC_FIREBASE_* / EXPO_PUBLIC_FUNCTIONS_REGION in the hosting
 * environment to point it elsewhere. Emulators and test hooks are always off.
 */

import { prepareFaceCheckAssets } from "./face-check-assets.mjs";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { cities } from "../content/cities.mjs";
import { compare } from "../content/compare.mjs";
import { workCircles } from "../content/work-circles.mjs";
import { weddingNods } from "../content/wedding-nods.mjs";
import { abroad, secondChances, trust } from "../content/growth.mjs";
import { core } from "../content/core.mjs";
import { guidesA } from "../content/guides-a.mjs";
import { guidesB } from "../content/guides-b.mjs";
import { intents } from "../content/intents.mjs";
import { campaigns, validateCampaign } from "../content/campaigns.mjs";
import { renderCampaign } from "./campaign-pages.mjs";
import { closeDiwali, closeStrangerMeet, diwaliOpen, expireCampaigns, stampStrangerMeetEdition, strangerMeetEditionPage, strangerMeetOpen } from "./seasonal.mjs";
import { FOOTER, renderPage, stripHtml } from "./render-pages.mjs";
import { seoConfig, sitemapXml } from "./seo.mjs";

const web = resolve(import.meta.dirname, "..");
const app = resolve(web, "../muse-mobile");
const output = resolve(web, "dist");
const exported = resolve(web, ".browser-export");

/** A PAIRE_* site variable; the earlier CHITTHI_* name still works, so a renamed brand never drops back to placeholders. */
const siteVar = (name) => process.env[`PAIRE_${name}`] || process.env[`CHITTHI_${name}`] || undefined;

if (!existsSync(resolve(app, "node_modules/expo"))) {
  execFileSync("npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], { cwd: app, stdio: "inherit" });
}

// Legal links inside the app point at this same site when we know its address.
const { origin: siteUrl, indexable } = seoConfig();

const env = {
  ...process.env,
  EXPO_NO_DOTENV: "1",
  EXPO_PUBLIC_USE_FIREBASE_EMULATOR: "false",
  EXPO_PUBLIC_TEST_SERVER: "false",
  EXPO_PUBLIC_E2E: "false",
  // Native-only providers stay off in the browser.
  EXPO_PUBLIC_CALL_DOMAIN: "",
  EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: "",
  EXPO_PUBLIC_REVENUECAT_IOS_KEY: "",
  ...(siteVar("SUPPORT_EMAIL") && !process.env.EXPO_PUBLIC_SUPPORT_EMAIL ? { EXPO_PUBLIC_SUPPORT_EMAIL: siteVar("SUPPORT_EMAIL") } : {}),
  ...(siteUrl && !process.env.EXPO_PUBLIC_LEGAL_BASE_URL ? { EXPO_PUBLIC_LEGAL_BASE_URL: siteUrl } : {})
};

rmSync(output, { recursive: true, force: true });
rmSync(exported, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

execFileSync(
  process.execPath,
  [resolve(app, "node_modules/expo/bin/cli"), "export", "--platform", "web", "--output-dir", exported, "--clear"],
  { cwd: app, env, stdio: "inherit" }
);

// The app's assets live at the root (/_expo, /assets); its page moves to /app/.
for (const item of readdirSync(exported)) {
  if (item !== "index.html") cpSync(resolve(exported, item), resolve(output, item), { recursive: true });
}
mkdirSync(resolve(output, "app"), { recursive: true });
writeFileSync(
  resolve(output, "app/index.html"),
  readFileSync(resolve(exported, "index.html"), "utf8")
    .replace(/<title>[^<]*<\/title>/, "<title>Paire — Find your Paire</title>")
    .replace(
      "</head>",
      '<meta name="description" content="Paire: likes with notes, reveal who likes you with Plus, and privacy controls built for India." />' +
        '<meta name="theme-color" content="#9A2C5A" /><link rel="manifest" href="/manifest.webmanifest" />' +
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png" /><meta name="robots" content="noindex" /></head>'
    )
);

cpSync(resolve(web, "site"), output, { recursive: true });
// Vercel gives a matching static file precedence over the live room rewrite.
// Local static previews use the same shell and fetch their listing progressively.
if (!process.env.VERCEL) cpSync(resolve(web, "../../firebase/functions/templates/event-room.html"), resolve(output,"events/index.html"));
await prepareFaceCheckAssets(output);



// Meta Pixel for ads (PAIRE_META_PIXEL_ID in Vercel): PageView everywhere, Lead when someone opens the app,
// and the app itself reports CompleteRegistration and Purchase (src/services/analytics.ts).
const pixelId = /^\d{6,20}$/.test(siteVar("META_PIXEL_ID") ?? "") ? siteVar("META_PIXEL_ID") : "";
const pixel = pixelId
  ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="/app/"]');if(a)fbq('track','Lead')});</script>`
  : "";

// Anonymous page counts for /metrics/: no cookies, no IP or user IDs. The browser only remembers
// (localStorage) whether it already visited today, so daily visitors can be counted.
const visitBeacon = `<script>(function(){try{if(navigator.webdriver)return;var q=new URLSearchParams(location.search),d=new Date(Date.now()+198e5).toISOString().slice(0,10),n=0;try{if(localStorage.getItem('paire_seen')!==d){localStorage.setItem('paire_seen',d);n=1}}catch(e){}var b=JSON.stringify({p:location.pathname,r:document.referrer,s:q.get('utm_source')||'',f:q.has('fbclid')?1:0,g:q.has('gclid')?1:0,n:n});if(navigator.sendBeacon)navigator.sendBeacon('/v/',new Blob([b],{type:'text/plain'}));else fetch('/v/',{method:'POST',body:b,keepalive:true})}catch(e){}})()</script>`;

// Site pages: absolute URLs for canonical links, structured data and social previews.
const origin = siteUrl || "https://www.paire.in";
// Search Console / Bing Webmaster Tools ownership tags (PAIRE_GOOGLE_SITE_VERIFICATION, PAIRE_BING_SITE_VERIFICATION).
const verificationTags = [["google-site-verification", siteVar("GOOGLE_SITE_VERIFICATION")], ["msvalidate.01", siteVar("BING_SITE_VERIFICATION")]]
  .filter(([, value]) => value && /^[\w-]{10,100}$/.test(value))
  .map(([name, value]) => `<meta name="${name}" content="${value}">`).join("");
// No Meta Pixel where the URL fragment carries choices (the pixel reads the full URL) or where
// the page promises that nothing typed leaves the browser.
const NO_PIXEL = ["date-duet/", "pitch-a-friend/", "me-vs-family/"];
for (const page of ["index.html", "diwali-together/index.html", "stranger-meet/index.html", "garba-nights/index.html", "vibe-quiz/index.html", "date-duet/index.html", "dating-bio/index.html", "conversation-cards/index.html", "date-ideas/index.html", "vouch/index.html", "love-language-quiz/index.html", "texting-style-quiz/index.html", "pitch-a-friend/index.html", "me-vs-family/index.html"]) {
  const file = resolve(output, page);
  writeFileSync(
    file,
    (page.startsWith("stranger-meet/") ? stampStrangerMeetEdition(closeStrangerMeet(expireCampaigns(readFileSync(file, "utf8")))) : closeDiwali(expireCampaigns(readFileSync(file, "utf8"))))
      .split("%SITE_URL%").join(origin)
      .replace('content="/og-image.png"', `content="${origin}/og-image.png"`)
      .replace(/<footer class="wrap">[\s\S]*?<\/footer>/, FOOTER)
      .replace("</head>", `${page === "index.html" ? verificationTags : ""}${NO_PIXEL.some((path) => page.startsWith(path)) ? "" : pixel}${visitBeacon}</head>`)
  );
}

// Stranger Meet share pages, one per dated edition: the same page with that edition's preview card (noindex).
for (const [id, dir] of [["christmas", "christmas"], ["newyear", "new-year"]]) {
  mkdirSync(resolve(output, "stranger-meet", dir), { recursive: true });
  writeFileSync(resolve(output, "stranger-meet", dir, "index.html"), strangerMeetEditionPage(readFileSync(resolve(output, "stranger-meet/index.html"), "utf8"), id));
}

// Guides, city pages, comparisons, about, pricing… (apps/web/content). Existing pages are listed
// too so content can link to them in "Keep reading".
const contentPages = [...core, ...compare, ...cities, ...intents, ...guidesA, ...guidesB, ...secondChances, ...workCircles, ...weddingNods, ...trust, ...abroad];
const linkable = [
  ...contentPages,
  ...(strangerMeetOpen() ? [{ path: "stranger-meet/", crumb: "Stranger Meet", h1: "Stranger Meet: New Year edition", description: "A free, optional New Year edition of Paire for adults 18+. Pick a plan and your city; if another adult there picked the same, Paire introduces you. Open until 2 January 2027." }] : []),
  ...(diwaliOpen() ? [{ path: "diwali-together/", crumb: "Diwali Together", h1: "Diwali Together", description: "A voluntary Diwali edition of Paire for adults away from home, with a free invitation card maker. Open until 10 November 2026." }] : []),
  { path: "conversation-cards/", crumb: "Conversation cards", h1: "Conversation cards", description: "64 free, original questions in eight decks for people getting to know each other. Share a deck with one link; answers are never stored." },
  { path: "date-ideas/", crumb: "First-date ideas generator", h1: "First-date ideas", description: "Free first-date ideas for Indian cities by budget, indoors or outdoors, time of day and comfort. Public places only; nothing you pick is sent." },
  { path: "love-language-quiz/", crumb: "Love language quiz", h1: "What's your love language?", description: "A free 2-minute reflection quiz on how you like to feel cared for: your mix of kind words, time together, helping hands, thoughtful gifts and closeness." },
  { path: "texting-style-quiz/", crumb: "Texting style quiz", h1: "What kind of texter are you?", description: "A free 2-minute quiz on how you chat when getting to know someone, with a tip to keep a new conversation going. Answers stay in your browser." },
  { path: "pitch-a-friend/", crumb: "Pitch My Friend", h1: "Pitch your single friend in 5 slides", description: "Make five story-size slides about a single friend who said yes to being pitched: green flags, a public first-date idea and 'want an intro? ask me'. Free, no account, made in your browser." },
  { path: "me-vs-family/", crumb: "Me vs Mummy-Papa", h1: "Me vs Mummy-Papa", description: "Pick 5 things you want in a partner, a parent picks 5 from a WhatsApp link, and see where you agree with 3 things to talk about. Hinglish and English. Nothing is stored by Paire." },
  { path: "vouch/", crumb: "Vouch for a friend", h1: "Vouch for a friend", description: "Write a line for a friend's dating profile and send it to them; they decide whether to use it. Free, nothing stored." },
  { path: "dating-bio/", crumb: "Dating bio checker", h1: "Dating bio checker", description: "A free, private dating bio checker: six writing checks, a contact-details safety check, and example bios in English and Hinglish. Runs in your browser." },
  { path: "vibe-quiz/", crumb: "Dating vibe quiz", h1: "What's your dating vibe?", description: "A free 1-minute quiz: are you a Cozy Romantic, Midnight Philosopher, Adventure Spark or Movie Dreamer, and who do you click with?" },
  { path: "safety/", crumb: "Dating safety guide", h1: "Dating safety", description: "Paire's safety guide: before you meet, on the date, and how reporting works." }
];
for (const page of contentPages) {
  mkdirSync(resolve(output, page.path), { recursive: true });
  writeFileSync(resolve(output, page.path, "index.html"), (renderPage(page, { origin, pages: linkable, extraHead: `${pixel}${visitBeacon}` })));
}

// Campaign landing pages (/c/<slug>/) from content/campaigns.mjs: validated, noindex,
// never in the sitemap. Drafts are built only with PAIRE_CAMPAIGN_DRAFTS=1 (local preview).
const istToday = new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
for (const campaign of campaigns) {
  const problems = validateCampaign(campaign, { imageExists: (file) => existsSync(resolve(web, "site/c/images", file)) });
  if (problems.length) throw new Error(`Campaign ${campaign.slug}: ${problems.join("; ")}`);
  if (campaign.status === "draft" && process.env.PAIRE_CAMPAIGN_DRAFTS !== "1") continue;
  mkdirSync(resolve(output, "c", campaign.slug), { recursive: true });
  writeFileSync(resolve(output, "c", campaign.slug, "index.html"), renderCampaign(campaign, { origin, pixel, today: istToday }));
}

// IndexNow (Bing, Yandex, Seznam…; ChatGPT search reads Bing's index): the key file is
// apps/web/site/<key>.txt; after each deploy run `node apps/web/scripts/indexnow.mjs`.
{
  const appIndex = resolve(output, "app/index.html");
  writeFileSync(appIndex, readFileSync(appIndex, "utf8").replace("</head>", `${pixel}${visitBeacon}</head>`));
}
mkdirSync(resolve(output, "fonts"), { recursive: true });
for (const [weight, kind] of [["400Regular", "regular"], ["700Bold", "bold"]]) {
  cpSync(
    resolve(app, `node_modules/@expo-google-fonts/space-grotesk/${weight}/SpaceGrotesk_${weight}.ttf`),
    resolve(output, `fonts/space-grotesk-${kind}.ttf`)
  );
}
// Business details for the legal pages come from the environment, never from source.
const effectiveDate =
  siteVar("LEGAL_EFFECTIVE_DATE") ||
  new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const legalDetails = {
  "[SUPPORT EMAIL]": siteVar("SUPPORT_EMAIL"),
  "[GRIEVANCE EMAIL]": siteVar("GRIEVANCE_EMAIL") || siteVar("SUPPORT_EMAIL"),
  "[GRIEVANCE OFFICER NAME]": siteVar("GRIEVANCE_OFFICER") || "Hritik Chaudhary",
  "[POSTAL ADDRESS]": siteVar("POSTAL_ADDRESS"),
  "[CITY]": siteVar("JURISDICTION_CITY"),
  "[EFFECTIVE DATE]": effectiveDate
};
const missing = Object.entries(legalDetails).filter(([, value]) => !value).map(([key]) => key);
const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const DRAFT_BANNER = /<div class="card"><strong>Private preview · Legal draft<\/strong>.*?<\/div>/s;
const legalDescriptions = {
  privacy: "How Paire handles account data, photos, messages, location, browser notifications and Date Duet links, and the choices available to members.",
  terms: "Paire's terms for adult members, acceptable use, account access, fixed-duration Plus passes and messaging access.",
  "community-guidelines": "Paire community guidelines: consent, respectful conversations, authentic profiles, prohibited conduct and reporting.",
  safety: "Practical safer dating advice from Paire: protect personal details, recognise scams, meet in public and report concerns.",
  "delete-account": "How to delete a Paire account and what happens to profile data, messages and retained records.",
  refunds: "Paire's refund policy for Plus passes and messaging purchases, including payment issues and how to contact support.",
  contact: "Contact Paire for account support, payment concerns, privacy questions, grievance support and partnerships."
};
for (const page of ["privacy", "terms", "community-guidelines", "safety", "delete-account", "refunds", "contact"]) {
  let html = readFileSync(resolve(web, "legal", `${page}.html`), "utf8");
  for (const [placeholder, value] of Object.entries(legalDetails)) {
    if (value) html = html.split(placeholder).join(escapeHtml(value));
  }
  if (!missing.length) html = html.replace(DRAFT_BANNER, "");
  html = html.replace("</head>", `<link rel="canonical" href="${escapeHtml(origin)}/${page}/"><meta name="description" content="${escapeHtml(legalDescriptions[page])}"><meta property="og:site_name" content="Paire"><meta property="og:type" content="website"><meta property="og:title" content="${html.match(/<title>([^<]+)<\/title>/)?.[1] || "Paire"}"><meta property="og:description" content="${escapeHtml(legalDescriptions[page])}"><meta property="og:url" content="${escapeHtml(origin)}/${page}/"><meta property="og:image" content="${escapeHtml(origin)}/og-image.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${escapeHtml(origin)}/og-image.png">${missing.length ? '<meta name="robots" content="noindex, follow">' : ""}<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": page === "contact" ? "ContactPage" : "WebPage", name: html.match(/<title>([^<]+)<\/title>/)?.[1] || "Paire", url: `${origin}/${page}/`, inLanguage: "en-IN", isPartOf: { "@id": `${origin}/#website` } }).replace(/</g, "\\u003c")}</script>${visitBeacon}</head>`);
  mkdirSync(resolve(output, page), { recursive: true });
  writeFileSync(resolve(output, page, "index.html"), html);
}
if (missing.length) {
  console.warn(`Legal pages still show draft placeholders: ${missing.join(", ")}. Set the PAIRE_* variables (docs/vercel.md) before launch.`);
}
cpSync(resolve(web, "legal/styles.css"), resolve(output, "styles.css"));

// Public production pages index by default; an explicit false flag keeps a launch
// hold. Preview/development builds stay noindex even with inherited true flags.
// The founder dashboard is deliberately not named here: it opens only at /metrics?key=admin
// (a vercel.json rewrite), carries noindex, and needs an allowed Google account.
writeFileSync(
  resolve(output, "robots.txt"),
  indexable
    ? `User-agent: *\nAllow: /\nDisallow: /app/\nDisallow: /auth/\nDisallow: /metrics\nDisallow: /_d6ad65113cb02b1461f/\nDisallow: /pay/\n\nSitemap: ${siteUrl}/sitemap.xml\n`
    : "User-agent: *\nDisallow: /\n"
);
const publicPaths = ["/", ...(diwaliOpen() ? ["/diwali-together/"] : []), ...(strangerMeetOpen() ? ["/stranger-meet/"] : []), "/vibe-quiz/", "/date-duet/", "/dating-bio/", "/conversation-cards/", "/date-ideas/", "/vouch/", "/love-language-quiz/", "/texting-style-quiz/", "/pitch-a-friend/", "/me-vs-family/", ...contentPages.map((page) => `/${page.path}`), ...(!missing.length ? ["safety/", "community-guidelines/", "contact/", "terms/", "privacy/", "refunds/", "delete-account/"].map((page) => `/${page}`) : [])];
writeFileSync(resolve(output, "sitemap.xml"), sitemapXml(origin, publicPaths));
writeFileSync(resolve(output, "urls.txt"), publicPaths.map((path) => `${origin}${path}`).join("\n") + "\n");
if (!indexable) {
  const noindexPages = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = resolve(dir, entry.name);
      if (entry.isDirectory()) noindexPages(file);
      else if (entry.name.endsWith(".html")) writeFileSync(file, readFileSync(file, "utf8").replace(/<meta name="robots"[^>]*>/g, "").replace("</head>", '<meta name="robots" content="noindex, follow"></head>'));
    }
  };
  noindexPages(output);
}

// llms.txt (a map for AI assistants) lists every page; llms-full.txt carries their full text.
const section = (title, pages) => `\n## ${title}\n\n${pages.map((page) => `- [${page.crumb ?? stripHtml(page.h1)}](${origin}/${page.path}): ${stripHtml((page.description))}`).join("\n")}\n`;
writeFileSync(
  resolve(output, "llms.txt"),
  readFileSync(resolve(web, "site/llms.txt"), "utf8").trimEnd() + "\n" +
    section("About Paire", core.filter((page) => page.type !== "hub")) +
    section("Trust and privacy", trust) +
    section("Indians abroad", abroad) +
    section("Work Circles", workCircles) +
    section("Wedding Nods", weddingNods) +
    `\n## Interactive experiences\n\n${strangerMeetOpen() ? `- [Stranger Meet: New Year edition](${origin}/stranger-meet/): A free, optional New Year 2026-27 edition for adults 18+, open until 2 January 2027 India time. Members pick up to three broad plans and a city, and Paire introduces two adults in the same city who picked the same plan; each chooses whether to connect. Paire does not host events, book venues, check parties or hosts, or promise introductions.\n` : ""}${diwaliOpen() ? `- [Diwali Together](${origin}/diwali-together/): A voluntary Diwali 2026 edition for adults away from home, open until 10 November 2026 India time, plus a free no-signup invitation card maker. Paire does not host events or promise matches.\n` : ""}- [Date Duet](${origin}/date-duet/): A free two-person first-date planner, shared by link. Uses mutual activities, time-window preferences, spending caps, pace and setting. No account, automatic match or booking.\n- [Dating vibe quiz](${origin}/vibe-quiz/): A playful personality quiz, not a scientific compatibility score.\n- [Dating bio checker](${origin}/dating-bio/): A free, private bio checker with six writing checks, a contact-details safety check, example bios in English and Hinglish, prompt ideas and first-message ideas. Fixed rules, no AI; nothing typed leaves the browser.\n- [Conversation cards](${origin}/conversation-cards/): 64 original questions in eight decks (interests, travel, food, first dates, values, goals, intentions, just for fun). A shared link carries only the deck and order, never answers.\n- [First-date ideas](${origin}/date-ideas/): Curated first-date idea types for Indian cities, filtered by budget, indoors or outdoors, time of day, little walking and quiet places. Public places only; no named venues, prices or partnerships.\n- [Love language quiz](${origin}/love-language-quiz/): A free 2-minute reflection quiz with original questions on how you like to feel cared for (kind words, time together, helping hands, thoughtful gifts, closeness), showing your mix and a line for your profile. For fun, not a scientific test, and not the official assessment from Gary Chapman's book. Answers stay in the browser.\n- [Texting style quiz](${origin}/texting-style-quiz/): A free 2-minute quiz on how you chat when getting to know someone (voice notes, quick replies, paragraphs, memes or meeting soon), with a tip to keep a new conversation going. Answers stay in the browser.\n- [Vouch for a friend](${origin}/vouch/): Write a short line for a friend's dating profile from chosen qualities and one sentence, then send it to them; they decide whether to use it. Built in the browser; nothing stored or posted, and no profile is created for anyone.\n- [Pitch My Friend](${origin}/pitch-a-friend/): A free, no-account tool for adults pitching a single friend who is 18+ and said yes. Pick up to three green flags, a public first-date idea and a nickname, and get five 1080x1920 slides plus WhatsApp text. Phone numbers, emails, handles and links are removed; no photos; nothing typed leaves the browser. A pitch is not a Paire profile.\n- [Me vs Mummy-Papa](${origin}/me-vs-family/): A free conversation starter in Hinglish and English. You pick 5 of 20 things you want in a partner, a parent picks 5 from a WhatsApp link, and a card shows how many you agree on with 3 talk prompts. No caste, religion, skin, height, salary or gotra options. The picks travel only in the URL fragment; nothing is stored by Paire, and Paire does not use them for matching.\n` +
    section("Paire compared with other apps", compare) +
    section("Dating guides for India", [...guidesA, ...guidesB, ...secondChances, ...intents.filter((page) => page.path.startsWith("guides/"))]) +
    section("Dating in Indian cities", [...intents.filter((page) => page.path.startsWith("dating/")), ...cities]) +
    `\nFull text of these pages: ${origin}/llms-full.txt\n`
);
writeFileSync(
  resolve(output, "llms-full.txt"),
  `# Paire: full text\n\n${readFileSync(resolve(web, "site/llms.txt"), "utf8").trim()}\n\n${strangerMeetOpen() ? `## Stranger Meet: New Year edition\n\nURL: ${origin}/stranger-meet/\nA free, optional edition of Paire for adults 18+ over the 2026-27 New Year, open 20 December 2026 to 2 January 2027 (India time). Members open it inside the app, pick up to three broad plans (midnight countdown, dinner or chai, lights walk or market, party or get-together) and one of twelve cities. If another eligible adult in the same city picked the same plan, Paire introduces the two and each chooses whether to connect; if both do, they match and can chat under Paire's usual rules. Paire does not host events, book tables, check venues, parties or hosts, or send anyone to attend, and it cannot promise an introduction or a match. Meet in public places and tell a friend. The city and plans are kept until 2 January or until the member leaves or deletes their account, and are not shown on the profile.\n\n` : ""}${diwaliOpen() ? `## Diwali Together\n\nURL: ${origin}/diwali-together/\nA voluntary Diwali 2026 edition of Paire for adults 18+ who are away from home, open 24 October to 10 November 2026 (India time); Diwali is Sunday 8 November 2026 per India Post. Members opt in inside the app, choose up to three days and three public plans (chai & mithai, mela stroll, lights walk, café meal, Diwali bash) and see nearby members with a matching day and plan. Matching is mutual only; other members never see exact dates. Paire does not host or organise events, does not show who has joined and cannot promise matches. The page also has a free, no-signup invitation card maker that runs in the browser; nothing is uploaded. Joining and matching are free; sending messages follows Paire's normal rules.\n\n` : ""}## Date Duet\n\nURL: ${origin}/date-duet/\nA free, no-signup two-person first-date planner for adults. Each person chooses activities, broad time-window preferences, a spending cap, maximum duration and setting. The blueprint respects both sets of choices or explains the differences. Share links carry preset choices in the URL fragment, readable and editable by link holders. There are no names, exact locations, real availability, automatic messages, matches or bookings. Answers are not sent to the visit counter; anonymous action counts measure use, not unique people or delivered invitations.\n\n` +
    contentPages.filter((page) => page.type !== "hub").map((page) => [
      `---\n\n# ${stripHtml(page.h1)}\n\nURL: ${origin}/${page.path}\nUpdated: ${page.updated}\n\n${stripHtml((page.lede))}`,
      page.summary ? `\n\nIn short:\n${page.summary.map((line) => `- ${stripHtml((line))}`).join("\n")}` : "",
      `\n\n${stripHtml((page.body ?? ""))}`,
      page.faq?.length ? `\n\n## Questions\n\n${page.faq.map(([q, a]) => `Q: ${q}\nA: ${stripHtml((a))}`).join("\n\n")}` : ""
    ].join("")).join("\n\n") + "\n"
);
writeFileSync(
  resolve(output, "404.html"),
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found — Paire</title><link rel="stylesheet" href="/site.css"><main class="wrap section"><a class="wordmark" href="/app/">paire<span>.</span></a><h1>This page wandered off.</h1><p>Head back home or open the dating app.</p><a class="button" href="/app/">Back home</a> <a class="text-link" href="/app/">Open Paire</a></main></html>'
);
rmSync(exported, { recursive: true, force: true });
console.log(`Paire web built in ${output}${siteUrl ? ` for ${siteUrl}` : ""}. Emulators and test hooks are off.`);
