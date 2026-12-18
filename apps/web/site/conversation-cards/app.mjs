import { DECKS, readLink, shareLink, shuffled } from "./core.mjs";

// Anonymous step counts (once per page load each); never which card or deck someone saw.
const sent = new Set();
function track(e) {
  if (sent.has(e) || navigator.webdriver) return;
  sent.add(e);
  try { navigator.sendBeacon?.("/v/", new Blob([JSON.stringify({ p: "/conversation-cards/", e })], { type: "text/plain" })); } catch { /* optional */ }
}

const $ = (id) => document.getElementById(id);
const status = $("status");
const say = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };
const picker = $("decks"), play = $("play"), card = $("card"), count = $("count"), title = $("deck-title");
let deck = null, order = [], index = 0, seed = 1;

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

for (const [id, item] of Object.entries(DECKS)) {
  const button = el("button", { type: "button", class: "deck" });
  button.append(el("strong", {}, item.label), el("span", {}, item.blurb), el("small", {}, `${item.cards.length} cards`));
  button.addEventListener("click", () => open(id, Math.floor(Math.random() * 999_999) + 1));
  picker.append(button);
}

function render() {
  card.textContent = order[index];
  count.textContent = `Card ${index + 1} of ${order.length}`;
  $("prev").disabled = index === 0;
  $("next").textContent = index === order.length - 1 ? "Start again" : "Next card →";
  if (index === order.length - 1) track("cards_completed");
}

function open(id, nextSeed) {
  deck = id; seed = nextSeed; index = 0;
  order = shuffled(DECKS[id].cards, seed);
  title.textContent = DECKS[id].label;
  play.hidden = false;
  track("cards_started");
  render();
  title.focus({ preventScroll: false });
  if (history.replaceState) history.replaceState(null, "", `/conversation-cards/?deck=${id}&seed=${seed}`);
}

$("next").addEventListener("click", () => { index = index === order.length - 1 ? 0 : index + 1; render(); });
$("prev").addEventListener("click", () => { if (index > 0) { index -= 1; render(); } });
$("shuffle").addEventListener("click", () => open(deck, Math.floor(Math.random() * 999_999) + 1));
$("back").addEventListener("click", () => { play.hidden = true; picker.querySelector("button")?.focus(); });
$("copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(order[index]); say("Question copied."); }
  catch { say("Couldn't copy here. Select the question and copy it instead."); }
});
$("share").addEventListener("click", async () => {
  track("cards_shared");
  const url = shareLink(location.origin, deck, seed);
  const text = `Let's play ${DECKS[deck].label} conversation cards. Same cards, same order:`;
  if (navigator.share) { try { await navigator.share({ title: "Conversation cards", text, url }); } catch { /* closed */ } return; }
  try { await navigator.clipboard.writeText(url); say("Link copied. It shares the deck, not your answers."); }
  catch { say(url); }
});
$("wa").addEventListener("click", (event) => {
  track("cards_shared");
  event.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(`Let's play ${DECKS[deck].label} conversation cards: ${shareLink(location.origin, deck, seed)}`)}`;
});
for (const link of document.querySelectorAll('a[href^="/app/"]')) link.addEventListener("click", () => track("cards_app_opened"));
for (const link of document.querySelectorAll('a[href^="/date-duet/"]')) link.addEventListener("click", () => track("cards_duet_opened"));

const shared = readLink(location.search);
if (shared.deck) open(shared.deck, shared.seed ?? 1);
