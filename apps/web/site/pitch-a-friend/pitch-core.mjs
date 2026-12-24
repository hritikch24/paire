/**
 * Pitch My Friend: a 5-slide "why my friend is a catch" deck, made in the browser.
 *
 * Self-contained on purpose (no imports) so another brand can copy this file and pass
 * its own theme. Nothing here touches the network: the page that uses it draws the
 * slides on a canvas and the visitor shares them with their own phone.
 *
 * Rules the deck enforces:
 *  - two consent ticks (the friend is 18+ and said yes) before the form opens;
 *  - every text field loses phone numbers, emails, @handles, UPI ids and links;
 *  - every text field has a length cap; chips come only from fixed lists;
 *  - no photos.
 */

export const SLIDE_W = 1080;
export const SLIDE_H = 1920;
export const LIMITS = Object.freeze({ name: 20, custom: 40, goodToKnow: 60, pitcher: 20 });
export const MAX_FLAGS = 3;

export const GREEN_FLAGS = Object.freeze([
  { id: "kind", label: "Kind to everyone, waiters included" },
  { id: "funny", label: "Makes the whole group laugh" },
  { id: "listener", label: "Actually listens" },
  { id: "loyal", label: "Loyal friend" },
  { id: "calm", label: "Calm when plans go wrong" },
  { id: "replies", label: "Replies like a normal person" },
  { id: "birthdays", label: "Remembers birthdays" },
  { id: "cook", label: "Cooks a great meal" },
  { id: "planner", label: "Plans the trips" },
  { id: "family", label: "Close to their family" },
  { id: "curious", label: "Curious about everything" },
  { id: "honest", label: "Honest, even when it is awkward" },
  { id: "reader", label: "Always reading something" },
  { id: "fit", label: "Up for a morning walk" },
  { id: "shows-up", label: "Shows up when it matters" },
  { id: "advice", label: "Gives the best advice" },
  { id: "animals", label: "Loves animals" },
  { id: "dancer", label: "First on the dance floor" },
  { id: "chai", label: "Knows the best chai spots" },
  { id: "on-time", label: "Never cancels last minute" },
  { id: "shares-food", label: "Shares their food" },
  { id: "driven", label: "Good at their work, not boring about it" },
  { id: "learner", label: "Always learning something new" },
  { id: "patient", label: "Patient with people" }
]);

/** First-date ideas, public places only. A brand may pass its own list in the theme. */
export const FIRST_DATES = Object.freeze([
  { id: "cafe", label: "Chai or coffee at a busy café" },
  { id: "park", label: "A daytime walk in a public park" },
  { id: "museum", label: "A museum or gallery visit" },
  { id: "books", label: "A bookshop browse, then coffee" },
  { id: "street-food", label: "A street-food crawl in a busy market" },
  { id: "games", label: "Bowling or an arcade" },
  { id: "comedy", label: "A comedy show" },
  { id: "flea", label: "A weekend flea market" }
]);

/** Paire's look. Another brand passes its own object with the same keys. */
export const PAIRE_THEME = Object.freeze({
  brand: "Paire",
  domain: "paire.in",
  path: "/pitch-a-friend",
  bg: "#302a2c",
  panel: "#3d3437",
  accent: "#efb8c4",
  ink: "#faf6f0",
  muted: "#cdbfc1",
  sans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  firstDates: FIRST_DATES
});

const CONTACT_PATTERNS = [
  /\S*@\S*/g, // emails, @handles, UPI ids
  /\b(?:https?:\/\/|www\.)\S*/gi, // links
  /\b[\w-]+(?:\.[\w-]+)*\.(?:com|in|net|org|co|io|me|app|ly|gg|xyz|info|link|page|site|bio|to|tv)\b(?:\/\S*)?/gi, // bare domains
  /[+(]*(?:\d[\s().+-]*){7,}/g // phone numbers: 7+ digits, any separators
];

/**
 * Cleans one free-text field: removes contact details and markup, folds whitespace,
 * then caps the length. Returns { text, removed } so the page can say what it took out.
 */
export function sanitize(input, max) {
  let text = String(input ?? "").normalize("NFKC").replace(/[\u0000-\u001f\u007f<>]/g, " ");
  const before = text;
  for (const pattern of CONTACT_PATTERNS) text = text.replace(pattern, " ");
  const removed = text !== before;
  text = text.replace(/\s+/g, " ").trim();
  text = [...text].slice(0, max).join("").trim();
  return { text, removed };
}

/** A first name or nickname: letters, marks, spaces, apostrophes, dots and hyphens only. */
export function cleanName(input, max = LIMITS.name) {
  const { text, removed } = sanitize(input, 200);
  const name = [...text.replace(/[^\p{L}\p{M}\s'.-]/gu, "").replace(/\s+/g, " ").trim()].slice(0, max).join("").trim();
  return { text: name, removed };
}

/** Step 2 opens only when both consent boxes are ticked. */
export const consentOk = (consent) => consent?.adult === true && consent?.agreed === true;

/**
 * Validates and cleans the form. Returns { ok, problems, notes, pitch }.
 * `notes` lists fields where contact details were taken out.
 */
export function buildPitch(input = {}, theme = PAIRE_THEME) {
  const problems = [];
  const notes = [];
  if (!consentOk(input.consent)) problems.push("Tick both boxes first: your friend is 18+ and said yes.");
  const name = cleanName(input.name);
  const pitcher = cleanName(input.pitcher, LIMITS.pitcher);
  const custom = sanitize(input.custom, LIMITS.custom);
  const goodToKnow = sanitize(input.goodToKnow, LIMITS.goodToKnow);
  for (const [field, value] of [["name", name], ["pitched by", pitcher], ["your own green flag", custom], ["good to know", goodToKnow]]) {
    if (value.removed) notes.push(`Contact details or links were taken out of "${field}".`);
  }
  const ids = [...new Set(Array.isArray(input.flags) ? input.flags : [])];
  const flags = ids.map((id) => GREEN_FLAGS.find((flag) => flag.id === id)).filter(Boolean);
  const dates = theme.firstDates ?? FIRST_DATES;
  const firstDate = dates.find((date) => date.id === input.firstDate);
  if (!name.text) problems.push("Add your friend's first name or nickname.");
  if (!pitcher.text) problems.push("Add your own nickname for the last slide.");
  if (flags.length === 0 && !custom.text) problems.push("Pick at least one green flag.");
  if (flags.length > MAX_FLAGS) problems.push(`Pick up to ${MAX_FLAGS} green flags.`);
  if (!firstDate) problems.push("Pick a first-date idea.");
  if (problems.length) return { ok: false, problems, notes };
  return {
    ok: true,
    problems,
    notes,
    pitch: { name: name.text, pitcher: pitcher.text, flags: flags.map((flag) => flag.label), custom: custom.text, firstDate: firstDate.label, goodToKnow: goodToKnow.text }
  };
}

/** The five slides as plain data: { kicker, title, lines }. The canvas and the copy text both use these. */
export function slides(pitch, theme = PAIRE_THEME) {
  const all = [...pitch.flags, ...(pitch.custom ? [pitch.custom] : [])];
  const reason = pitch.custom || pitch.flags[0];
  return [
    { kicker: "A PITCH FOR", title: pitch.name, lines: ["18+ and said yes to this pitch."] },
    { kicker: "WHY THEY'RE A CATCH", title: `Ask anyone who knows ${pitch.name}.`, lines: [reason] },
    { kicker: "GREEN FLAGS", title: `${all.length} green flag${all.length === 1 ? "" : "s"}`, lines: all },
    { kicker: "PERFECT FIRST DATE", title: pitch.firstDate, lines: pitch.goodToKnow ? [`Good to know: ${pitch.goodToKnow}`] : [] },
    { kicker: "WANT AN INTRO?", title: "Ask me.", lines: [`Pitched by ${pitch.pitcher}.`, `Not a ${theme.brand} profile. 18+.`] }
  ];
}

/** The footer printed on every slide. */
export const footer = (theme = PAIRE_THEME) => `made at ${theme.domain}${theme.path}`;

/** "Copy as WhatsApp text": the same words as the slides, in the same order. */
export function whatsappText(pitch, theme = PAIRE_THEME) {
  const parts = slides(pitch, theme).map((slide, index) => {
    const lines = slide.lines.map((line) => (slide.kicker === "GREEN FLAGS" ? `- ${line}` : line));
    return [`*${index + 1}/5 ${slide.kicker}*`, slide.title, ...lines].join("\n");
  });
  return `${parts.join("\n\n")}\n\n${footer(theme)}`;
}

/** Splits text into lines that fit `width` with the context's current font. */
export function wrap(ctx, text, width) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Draws slide `index` (0-4) on a canvas at 1080x1920. Works with any object that has
 * width, height and getContext("2d") (a real canvas, or a test double).
 */
export function drawSlide(canvas, slide, index, theme = PAIRE_THEME) {
  canvas.width = SLIDE_W;
  canvas.height = SLIDE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const pad = 96;
  const width = SLIDE_W - pad * 2;
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);
  ctx.fillStyle = theme.panel;
  ctx.fillRect(pad - 24, 420, width + 48, 1060);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = theme.accent;
  ctx.font = `700 64px ${theme.sans}`;
  ctx.fillText(theme.brand.toLowerCase() + ".", pad, 200);
  ctx.font = `600 30px ${theme.sans}`;
  ctx.fillStyle = theme.muted;
  ctx.fillText(`${index + 1} / 5`, SLIDE_W - pad - 80, 200);
  ctx.fillStyle = theme.accent;
  ctx.font = `700 36px ${theme.sans}`;
  ctx.fillText(slide.kicker, pad, 540);
  let y = 660;
  ctx.fillStyle = theme.ink;
  const titleSize = slide.title.length > 28 ? 72 : 104;
  ctx.font = `400 ${titleSize}px ${theme.serif}`;
  for (const line of wrap(ctx, slide.title, width).slice(0, 4)) { ctx.fillText(line, pad, y); y += titleSize * 1.15; }
  y += 40;
  ctx.font = `400 48px ${theme.sans}`;
  for (const text of slide.lines) {
    const bullet = slide.kicker === "GREEN FLAGS" ? "✓ " : "";
    for (const line of wrap(ctx, bullet + text, width).slice(0, 3)) {
      if (y > 1440) break;
      ctx.fillText(line, pad, y);
      y += 66;
    }
    y += 24;
  }
  ctx.fillStyle = theme.muted;
  ctx.font = `500 34px ${theme.sans}`;
  ctx.fillText(footer(theme), pad, SLIDE_H - 140);
  return true;
}

/** Anonymous step names the page may count. Nothing typed or picked is ever included. */
export const PITCH_EVENTS = Object.freeze(["pitch_view", "pitch_consent_ok", "pitch_generated", "pitch_share_native", "pitch_share_download", "pitch_share_copy", "pitch_cta_click"]);

/** The only body the page sends to the visit counter: page path and step name. */
export function beaconBody(page, event) {
  if (!PITCH_EVENTS.includes(event)) return null;
  return JSON.stringify({ p: page, e: event });
}
