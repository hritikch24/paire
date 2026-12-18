/**
 * Paire date ideas: a curated list of first-date idea types, filtered by plain rules.
 * No named venues, prices, availability or partnerships; every idea is a public
 * place. Nothing the visitor picks leaves the browser.
 */

export const CITIES = [
  { id: "delhi", label: "Delhi", page: "dating/delhi/", note: "Winter air quality can be poor and summer afternoons are very hot: check the AQI and the weather before an outdoor plan." },
  { id: "gurugram", label: "Gurugram", page: "dating/gurugram/", note: "Winter air quality can be poor: check the AQI before an outdoor plan, and pick somewhere easy for both of you to reach." },
  { id: "noida", label: "Noida", page: "dating/noida/", note: "Winter air quality can be poor: check the AQI before an outdoor plan. Metro-friendly spots make getting there and home easier." },
  { id: "mumbai", label: "Mumbai", page: "dating/mumbai/", note: "The monsoon (roughly June to September) brings heavy rain, so keep an indoor backup. Pick somewhere near a station for both of you." },
  { id: "bengaluru", label: "Bengaluru", page: "dating/bengaluru/", note: "Cross-city traffic can turn a short plan into a long one: choose somewhere roughly between you." },
  { id: "pune", label: "Pune", page: "dating/pune/", note: "Monsoon weekends are lovely but wet: keep an indoor backup for outdoor plans." },
  { id: "hyderabad", label: "Hyderabad", page: "dating/hyderabad/", note: "Summer afternoons are very hot: evenings or indoor plans are easier from March to June." },
  { id: "chennai", label: "Chennai", page: "dating/chennai/", note: "Afternoons are hot for much of the year: early mornings, evenings or indoor plans are easier." },
  { id: "kolkata", label: "Kolkata", page: "dating/kolkata/", note: "Monsoon rain and humid summers: keep an indoor backup, and evenings are usually more comfortable." },
  { id: "ahmedabad", label: "Ahmedabad", page: "dating/ahmedabad/", note: "Summers (April to June) are very hot: plan indoors or after sunset." },
  { id: "jaipur", label: "Jaipur", page: "dating/jaipur/", note: "Summer days are very hot: winter mornings and evenings are the best time for outdoor plans." },
  { id: "other", label: "Somewhere else", page: null, note: "Check the weather and pick a busy public place that's easy for both of you to reach." }
];

export const INTERESTS = [
  { id: "food", label: "Food & drink" },
  { id: "culture", label: "Culture & history" },
  { id: "outdoors", label: "Outdoors" },
  { id: "games", label: "Games & play" },
  { id: "creative", label: "Creative" },
  { id: "calm", label: "Calm & cosy" },
  { id: "active", label: "Active" }
];

/**
 * cost: free | low | check (prices vary; check before you go).
 * setting: indoor | outdoor. time: day | evening | either.
 * lowWalk: mostly seated or little walking. quiet: easy to talk.
 * duet: the matching Date Duet activity, if any.
 */
export const IDEAS = [
  { id: "chai-walk", title: "Chai and a short walk", detail: "Meet at a busy café or tea stall, then walk somewhere well lit nearby.", cost: "low", setting: "outdoor", time: "either", tags: ["food", "calm"], lowWalk: false, quiet: true, duet: "chai" },
  { id: "cafe", title: "A proper café conversation", detail: "One drink each at a café where you can hear each other. Easy to keep short or let run long.", cost: "low", setting: "indoor", time: "either", tags: ["food", "calm"], lowWalk: true, quiet: true, duet: "chai" },
  { id: "breakfast", title: "A weekend breakfast", detail: "Daylight, low pressure and a natural end time. Pick a busy breakfast place.", cost: "low", setting: "indoor", time: "day", tags: ["food", "calm"], lowWalk: true, quiet: true, duet: "chai" },
  { id: "street-food", title: "A small street-food crawl", detail: "Two or three stalls in a busy market area; share plates and rate each one.", cost: "low", setting: "outdoor", time: "evening", tags: ["food", "active"], lowWalk: false, quiet: false, duet: null },
  { id: "dessert", title: "Dessert and a detour", detail: "Meet for dessert, then decide together whether to stretch it into a walk.", cost: "low", setting: "indoor", time: "evening", tags: ["food", "calm"], lowWalk: true, quiet: true, duet: "dessert" },
  { id: "park-walk", title: "A daylight park walk", detail: "A well-used public park in daylight. Walking side by side makes talking easier.", cost: "free", setting: "outdoor", time: "day", tags: ["outdoors", "calm", "active"], lowWalk: false, quiet: true, duet: "walk" },
  { id: "sunrise", title: "A sunrise walk", detail: "An early start at a popular public walking spot, followed by breakfast.", cost: "free", setting: "outdoor", time: "day", tags: ["outdoors", "active"], lowWalk: false, quiet: true, duet: "walk" },
  { id: "bookshop", title: "A bookshop browse", detail: "Pick a book for each other within a small budget, or just swap recommendations.", cost: "free", setting: "indoor", time: "either", tags: ["culture", "calm", "creative"], lowWalk: true, quiet: true, duet: "books" },
  { id: "museum", title: "A museum or gallery visit", detail: "Each choose one piece and explain why. Check opening days, timings and entry fees first.", cost: "check", setting: "indoor", time: "day", tags: ["culture", "creative", "calm"], lowWalk: false, quiet: true, duet: "art" },
  { id: "heritage", title: "A heritage site in daylight", detail: "A well-visited monument or old quarter. Check timings and entry fees before you go.", cost: "check", setting: "outdoor", time: "day", tags: ["culture", "outdoors"], lowWalk: false, quiet: true, duet: null },
  { id: "board-games", title: "A board-game café", detail: "Games give you something to do with your hands and plenty to laugh about.", cost: "check", setting: "indoor", time: "either", tags: ["games", "food"], lowWalk: true, quiet: false, duet: "games" },
  { id: "bowling", title: "Bowling or an arcade", detail: "A bit of friendly competition at a busy entertainment centre.", cost: "check", setting: "indoor", time: "either", tags: ["games", "active"], lowWalk: false, quiet: false, duet: null },
  { id: "quiz-night", title: "A quiz night", detail: "Team up at a public quiz night. Check the schedule and whether you need to book.", cost: "check", setting: "indoor", time: "evening", tags: ["games", "culture"], lowWalk: true, quiet: false, duet: null },
  { id: "workshop", title: "A drop-in workshop", detail: "Pottery, painting or a cooking class that takes walk-ins. Check booking and fees.", cost: "check", setting: "indoor", time: "either", tags: ["creative", "active"], lowWalk: true, quiet: false, duet: null },
  { id: "open-mic", title: "An open mic or small gig", detail: "Live music or comedy at a public venue; talk between sets.", cost: "check", setting: "indoor", time: "evening", tags: ["culture", "creative"], lowWalk: true, quiet: false, duet: null },
  { id: "market", title: "A weekend market", detail: "Browse a busy flea, craft or farmers' market and pick one small thing each.", cost: "free", setting: "outdoor", time: "day", tags: ["creative", "food", "outdoors"], lowWalk: false, quiet: false, duet: null },
  { id: "cooking-swap", title: "A cuisine you've never tried", detail: "Choose a restaurant serving food neither of you has had before.", cost: "check", setting: "indoor", time: "evening", tags: ["food", "culture"], lowWalk: true, quiet: true, duet: null },
  { id: "photo-walk", title: "A phone-camera photo walk", detail: "Pick a theme (doors, signboards, street art) and compare your best shots after.", cost: "free", setting: "outdoor", time: "day", tags: ["creative", "outdoors", "active"], lowWalk: false, quiet: true, duet: null },
  { id: "library", title: "A public library or reading room", detail: "Quiet browsing, then a chat over chai nearby.", cost: "free", setting: "indoor", time: "day", tags: ["culture", "calm"], lowWalk: true, quiet: true, duet: "books" },
  { id: "badminton", title: "A game of badminton or table tennis", detail: "Book a public court or club table for an hour. Check court booking first.", cost: "check", setting: "indoor", time: "either", tags: ["active", "games"], lowWalk: false, quiet: false, duet: null },
  { id: "planetarium", title: "A planetarium or science centre show", detail: "A shared show gives you an easy first topic. Check show times and tickets.", cost: "check", setting: "indoor", time: "day", tags: ["culture", "calm"], lowWalk: true, quiet: false, duet: null },
  { id: "lake", title: "A lakeside or riverside promenade", detail: "A busy public promenade around sunset. Leave before it gets dark and quiet.", cost: "free", setting: "outdoor", time: "evening", tags: ["outdoors", "calm"], lowWalk: false, quiet: true, duet: "walk" }
];

export const COST_LABELS = { free: "Usually free", low: "Usually low cost", check: "Check prices first" };
const BUDGETS = { free: ["free"], low: ["free", "low"], flex: ["free", "low", "check"] };

/**
 * Picks up to `limit` ideas. Ideas that fail a hard rule (budget, setting, time,
 * little walking, quiet) never appear; interests only change the order.
 */
export function pickIdeas({ budget = "flex", interests = [], setting = "either", time = "either", lowWalk = false, quiet = false } = {}, limit = 5) {
  const costs = BUDGETS[budget] ?? BUDGETS.flex;
  const wanted = interests.filter((id) => INTERESTS.some((item) => item.id === id));
  return IDEAS
    .filter((idea) => costs.includes(idea.cost))
    .filter((idea) => setting === "either" || idea.setting === setting)
    .filter((idea) => time === "either" || idea.time === "either" || idea.time === time)
    .filter((idea) => !lowWalk || idea.lowWalk)
    .filter((idea) => !quiet || idea.quiet)
    .map((idea, index) => ({ idea, index, score: idea.tags.filter((tag) => wanted.includes(tag)).length }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ idea }) => idea);
}

export function city(id) {
  return CITIES.find((item) => item.id === id) ?? CITIES.at(-1);
}

/** Plain-text version of the ideas for copying. */
export function ideasText(ideas, cityId) {
  const place = city(cityId);
  const lines = ideas.map((idea) => `• ${idea.title}: ${idea.detail} (${COST_LABELS[idea.cost]})`);
  return [`First-date ideas${place.id === "other" ? "" : ` for ${place.label}`}:`, ...lines, "Meet in a busy public place and arrange your own way there and back."].join("\n");
}

export const SAFETY = [
  "Meet in a busy public place, and keep the first date short if you like.",
  "Arrange your own way there and back.",
  "Tell a friend where you'll be.",
  "Leave whenever you want to; you don't owe anyone an explanation."
];
