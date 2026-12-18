/**
 * Vouch for a friend (Paire Lab 05). Everything happens in the browser: the page
 * builds a line the friend can choose to put on their own dating profile. Nothing
 * is stored or sent, and no profile is ever created for anyone.
 */
import { contactWarnings } from "../dating-bio/core.mjs";

export const MAX_LINE = 140;
export const MAX_QUALITIES = 3;

export const QUALITIES = [
  { id: "kind", label: "Kind", phrase: "kind to everyone" },
  { id: "funny", label: "Funny", phrase: "properly funny" },
  { id: "listener", label: "Great listener", phrase: "a great listener" },
  { id: "loyal", label: "Loyal", phrase: "loyal to the core" },
  { id: "adventurous", label: "Adventurous", phrase: "always up for an adventure" },
  { id: "calm", label: "Calm", phrase: "calm when things go wrong" },
  { id: "curious", label: "Curious", phrase: "endlessly curious" },
  { id: "reliable", label: "Reliable", phrase: "someone who shows up when it matters" },
  { id: "thoughtful", label: "Thoughtful", phrase: "the one who remembers the small things" },
  { id: "foodie", label: "Foodie", phrase: "the best person to eat with" },
  { id: "honest", label: "Honest", phrase: "honest even when it's hard" },
  { id: "creative", label: "Creative", phrase: "quietly creative" },
  { id: "family", label: "Family-minded", phrase: "close to family" },
  { id: "ambitious", label: "Driven", phrase: "driven without being boring about it" },
  { id: "cheerful", label: "Cheerful", phrase: "the mood-lifter in any room" },
  { id: "patient", label: "Patient", phrase: "patient with people" }
];

export const RELATIONS = [
  { id: "friend", label: "Friend", words: "friend" },
  { id: "best-friend", label: "Best friend", words: "best friend" },
  { id: "college", label: "College friend", words: "college friend" },
  { id: "school", label: "School friend", words: "school friend" },
  { id: "colleague", label: "Colleague", words: "colleague" },
  { id: "flatmate", label: "Flatmate", words: "flatmate" },
  { id: "sibling", label: "Sibling", words: "sibling" },
  { id: "cousin", label: "Cousin", words: "cousin" }
];

/** A first name only: letters, apostrophes and hyphens, at most 20 characters, capitalised. */
export function cleanName(input) {
  const first = String(input ?? "").replace(/[^\p{L}\s'-]/gu, " ").trim().split(/\s+/)[0] ?? "";
  const name = first.slice(0, 20);
  return name ? name[0].toLocaleUpperCase("en-IN") + name.slice(1) : "";
}

/** The friend's own words, one line: no line breaks, links or markup, at most MAX_LINE characters. */
export function cleanLine(input) {
  return String(input ?? "").replace(/[<>]/g, "").replace(/https?:\/\/\S+/gi, "").replace(/\s+/g, " ").trim().slice(0, MAX_LINE).trim();
}

const list = (items) => items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

/**
 * Builds the vouch. Returns problems instead of text when the input can't be used:
 * no qualities, too many, an unknown relation, or contact details in the line.
 */
export function buildVouch({ name, relation, qualities, line }) {
  const problems = [];
  const picked = [...new Set(Array.isArray(qualities) ? qualities : [])].map((id) => QUALITIES.find((q) => q.id === id)).filter(Boolean);
  const rel = RELATIONS.find((r) => r.id === relation);
  if (!picked.length) problems.push("Pick at least one quality.");
  if (picked.length > MAX_QUALITIES) problems.push(`Pick up to ${MAX_QUALITIES} qualities.`);
  if (!rel) problems.push("Pick how you know them.");
  const words = cleanLine(line);
  const contact = contactWarnings(words);
  if (contact.length) problems.push(`Take out ${list(contact)}. Contact details don't belong on a dating profile.`);
  if (problems.length) return { ok: false, problems };
  const friend = cleanName(name);
  const phrases = picked.map((q) => q.phrase);
  const profileLine = `My ${rel.words} says I'm ${list(phrases)}.${words ? ` In their words: "${words}"` : ""}`;
  const message = `${friend ? `Hi ${friend}! ` : "Hi! "}I wrote this for your dating profile. Use it, change it or ignore it, it's up to you:\n\n${profileLine}`;
  return { ok: true, profileLine, message };
}

/** The link that goes with a shared vouch: the tool, tagged, never the vouch itself. */
export function shareLink(origin) {
  return `${origin}/vouch/?utm_source=vouch_share`;
}
