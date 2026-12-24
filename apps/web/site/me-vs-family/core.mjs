/**
 * Me vs Mummy-Papa: you pick 5 things you want in a partner, a parent picks 5 on the
 * same page from a WhatsApp link, and a card shows where you agree.
 *
 * Nothing is stored anywhere. The picks travel only in the URL fragment (#...), which
 * browsers never send to a server. The chip list deliberately has no caste, religion
 * name, skin, height, salary or gotra option (test/me-vs-family.test.mjs enforces it).
 */

export const PICKS = 5;

/** 20 chips, gender-neutral in both languages. Order is part of the link format: append only. */
export const CHIPS = Object.freeze([
  { id: "kind", en: "Kind", hi: "Saaf dil" },
  { id: "ambitious", en: "Ambitious", hi: "Bade sapne" },
  { id: "family", en: "Close to family", hi: "Family ke kareeb" },
  { id: "same-city", en: "Lives in the same city", hi: "Same shehar" },
  { id: "food", en: "Loves food", hi: "Khaane ka shauk" },
  { id: "fitness", en: "Into fitness", hi: "Fitness ka dhyaan" },
  { id: "kids", en: "Wants kids someday", hi: "Bachche, aage chalke" },
  { id: "travel", en: "Loves to travel", hi: "Ghoomne ka shauk" },
  { id: "calm", en: "Calm in fights", hi: "Jhagde mein shaanti" },
  { id: "funny", en: "Funny", hi: "Hasi-mazaak" },
  { id: "faith", en: "Faith matters to them", hi: "Aastha ho" },
  { id: "honest", en: "Honest", hi: "Imaandaari" },
  { id: "respects-work", en: "Respects my work", hi: "Mere kaam ki izzat" },
  { id: "housework", en: "Shares the housework", hi: "Ghar ke kaam mein saath" },
  { id: "elders", en: "Respects elders", hi: "Badon ki izzat" },
  { id: "learning", en: "Keeps learning", hi: "Seekhne ki aadat" },
  { id: "listens", en: "Really listens", hi: "Dhyaan se sunna" },
  { id: "space", en: "Gives me space", hi: "Thoda space" },
  { id: "loyal", en: "Loyal", hi: "Wafaadari" },
  { id: "talks", en: "Talks things out", hi: "Khul ke baat" }
]);

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
const VERSION = "v1";

const checksum = (indexes) => DIGITS[indexes.reduce((sum, n, i) => (sum + (n + 1) * (i + 3)) % 36, 7)];

/** Five unique known chip ids, or null. */
export function validPicks(ids) {
  if (!Array.isArray(ids) || ids.length !== PICKS) return null;
  if (new Set(ids).size !== PICKS) return null;
  return ids.every((id) => CHIPS.some((chip) => chip.id === id)) ? [...ids] : null;
}

const encodeSet = (ids) => ids.map((id) => DIGITS[CHIPS.findIndex((chip) => chip.id === id)]).join("");

/**
 * Builds the fragment (without "#"). With only `you` it is the link sent to a parent;
 * with both it is the result link. Throws on anything other than 5 unique known picks.
 */
export function encode(you, parent) {
  const a = validPicks(you);
  if (!a) throw new Error("You need exactly 5 picks.");
  const b = parent === undefined ? null : validPicks(parent);
  if (parent !== undefined && !b) throw new Error("They need exactly 5 picks.");
  const body = encodeSet(a) + (b ? `.${encodeSet(b)}` : "");
  const indexes = [...body.replace(".", "")].map((c) => DIGITS.indexOf(c));
  return `${VERSION}.${body}.${checksum(indexes)}`;
}

/** Reads a fragment ("#v1...." or "v1...."). Returns { you, parent|null } or null if it was tampered with. */
export function decode(fragment) {
  const raw = String(fragment ?? "").replace(/^#/, "");
  if (raw.length > 20) return null;
  const parts = raw.split(".");
  if (parts[0] !== VERSION || (parts.length !== 3 && parts.length !== 4)) return null;
  const sets = parts.slice(1, -1);
  const check = parts.at(-1);
  if (!sets.every((set) => /^[0-9a-z]{5}$/.test(set))) return null;
  const indexes = sets.join("").split("").map((c) => DIGITS.indexOf(c));
  if (indexes.some((n) => n < 0 || n >= CHIPS.length)) return null;
  if (checksum(indexes) !== check) return null;
  const toIds = (set) => validPicks([...set].map((c) => CHIPS[DIGITS.indexOf(c)].id));
  const you = toIds(sets[0]);
  const parent = sets[1] ? toIds(sets[1]) : null;
  if (!you || (sets[1] && !parent)) return null;
  return { you, parent };
}

const label = (id) => {
  const chip = CHIPS.find((c) => c.id === id);
  return `${chip.en} (${chip.hi})`;
};

/** "You agree on X of 5" plus 3 talk prompts, disagreements first. */
export function compare(you, parent) {
  const a = validPicks(you);
  const b = validPicks(parent);
  if (!a || !b) throw new Error("Both sides need exactly 5 picks.");
  const both = a.filter((id) => b.includes(id));
  const onlyYou = a.filter((id) => !b.includes(id));
  const onlyThem = b.filter((id) => !a.includes(id));
  const prompts = [];
  for (let i = 0; prompts.length < 3 && (i < onlyYou.length || i < onlyThem.length); i++) {
    if (onlyThem[i]) prompts.push(`They picked "${label(onlyThem[i])}" and you didn't. Ask them: what would that look like day to day?`);
    if (onlyYou[i] && prompts.length < 3) prompts.push(`You picked "${label(onlyYou[i])}" and they didn't. Tell them why it matters to you.`);
  }
  for (const id of both) if (prompts.length < 3) prompts.push(`You both picked "${label(id)}". What does that mean to each of you?`);
  return { agree: both.length, headline: `You agree on ${both.length} of ${PICKS}`, both, onlyYou, onlyThem, prompts };
}

/** The WhatsApp message to a parent: the link carries only chip numbers in the fragment. */
export function parentMessage(origin, you) {
  return `Mummy/Papa, quick one: pick 5 things you'd want in a partner for me, then show me the result. Takes 60 seconds, nothing is saved.\n${origin}/me-vs-family/?utm_source=family_share#${encode(you)}`;
}

/** Lohri launch copy shows from 13 Jan 2027 to 20 Jan 2027 (India time). The tool itself works any day. */
export function lohriCopyOn(now = Date.now()) {
  const ist = new Date(now + 5.5 * 3_600_000).toISOString().slice(0, 10);
  return ist >= "2027-01-13" && ist <= "2027-01-20";
}

export const CARD_W = 1080;
export const CARD_H = 1920;

function wrap(ctx, text, width) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the result card at 1080x1920 on a canvas (or a test double). */
export function drawResult(canvas, result) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const pad = 96;
  const width = CARD_W - pad * 2;
  ctx.fillStyle = "#302a2c";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = "#efb8c4";
  ctx.font = "700 64px system-ui, sans-serif";
  ctx.fillText("paire.", pad, 200);
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.fillText("ME VS MUMMY-PAPA", pad, 300);
  ctx.fillStyle = "#faf6f0";
  ctx.font = "400 112px Georgia, serif";
  let y = 470;
  for (const line of wrap(ctx, result.headline, width)) { ctx.fillText(line, pad, y); y += 128; }
  ctx.font = "400 40px system-ui, sans-serif";
  ctx.fillStyle = "#cdbfc1";
  y += 20;
  const agreed = result.both.length ? `Both picked: ${result.both.map((id) => CHIPS.find((c) => c.id === id).en).join(", ")}` : "No overlap yet. Good things to talk about.";
  for (const line of wrap(ctx, agreed, width).slice(0, 4)) { ctx.fillText(line, pad, y); y += 56; }
  y += 50;
  ctx.fillStyle = "#efb8c4";
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.fillText("3 THINGS TO TALK ABOUT", pad, y);
  y += 70;
  ctx.fillStyle = "#faf6f0";
  ctx.font = "400 40px system-ui, sans-serif";
  result.prompts.forEach((prompt, i) => {
    for (const line of wrap(ctx, `${i + 1}. ${prompt}`, width).slice(0, 4)) { if (y < 1700) ctx.fillText(line, pad, y); y += 54; }
    y += 30;
  });
  ctx.fillStyle = "#cdbfc1";
  ctx.font = "500 32px system-ui, sans-serif";
  ctx.fillText("A conversation starter, not a match score.", pad, CARD_H - 190);
  ctx.fillText("made at paire.in/me-vs-family", pad, CARD_H - 130);
  return true;
}

export const FAMILY_EVENTS = Object.freeze(["family_start", "family_link_sent", "family_parent_done", "family_result_shared", "family_cta_click"]);

/** The only body sent to the visit counter: page path and step name, never picks. */
export function beaconBody(event) {
  return FAMILY_EVENTS.includes(event) ? JSON.stringify({ p: "/me-vs-family/", e: event }) : null;
}
