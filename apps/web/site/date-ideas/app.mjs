import { CITIES, city, COST_LABELS, ideasText, INTERESTS, pickIdeas, SAFETY } from "./core.mjs";

// Anonymous step counts (once per page load each). The city and choices never leave the page.
const sent = new Set();
function track(e) {
  if (sent.has(e) || navigator.webdriver) return;
  sent.add(e);
  try { navigator.sendBeacon?.("/v/", new Blob([JSON.stringify({ p: "/date-ideas/", e })], { type: "text/plain" })); } catch { /* optional */ }
}

const $ = (id) => document.getElementById(id);
const status = $("status");
const say = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };
function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

const citySelect = $("city");
for (const item of CITIES) citySelect.append(el("option", { value: item.id }, item.label));
const interestBox = $("interests");
for (const item of INTERESTS) {
  const label = el("label");
  label.append(el("input", { type: "checkbox", name: "interest", value: item.id }), document.createTextNode(item.label));
  interestBox.append(label);
}

let last = [];
$("ideas-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const choice = {
    budget: form.get("budget") || "flex",
    interests: form.getAll("interest"),
    setting: form.get("setting") || "either",
    time: form.get("time") || "either",
    lowWalk: form.get("lowWalk") === "on",
    quiet: form.get("quiet") === "on"
  };
  last = pickIdeas(choice);
  const place = city(citySelect.value);
  const out = $("results");
  out.replaceChildren();
  out.hidden = false;
  track("ideas_generated");
  out.append(el("h2", { id: "results-title", tabindex: "-1" }, last.length ? `${last.length} idea${last.length === 1 ? "" : "s"}${place.id === "other" ? "" : ` for ${place.label}`}` : "No ideas match all of that"));
  if (!last.length) {
    out.append(el("p", {}, "Try a wider budget, “either” for indoors or outdoors, or untick an option."));
  } else {
    const list = el("ul", { class: "ideas" });
    for (const idea of last) {
      const item = el("li");
      item.append(el("h3", {}, idea.title), el("p", {}, idea.detail));
      const tags = el("div", { class: "tags" });
      tags.append(el("span", {}, COST_LABELS[idea.cost]), el("span", {}, idea.setting === "indoor" ? "Indoors" : "Outdoors"), el("span", {}, idea.time === "either" ? "Day or evening" : idea.time === "day" ? "Daytime" : "Evening"));
      if (idea.lowWalk) tags.append(el("span", {}, "Little walking"));
      item.append(tags);
      if (idea.duet) {
        const link = el("a", { href: "/date-duet/?utm_source=date-ideas" }, "Plan it together with Date Duet →");
        link.addEventListener("click", () => track("ideas_duet_opened"));
        item.append(link);
      }
      list.append(item);
    }
    out.append(list);
  }
  out.append(el("p", { class: "fine" }, place.note));
  if (place.page) {
    const more = el("p", { class: "fine" });
    const link = el("a", { href: `/${place.page}` }, `Dating in ${place.label}`);
    more.append(document.createTextNode("More for your city: "), link);
    out.append(more);
  }
  const safety = el("ul", { class: "fine" });
  for (const line of SAFETY) safety.append(el("li", {}, line));
  out.append(safety);
  $("results-title").focus({ preventScroll: false });
});

$("copy").addEventListener("click", async () => {
  if (!last.length) { say("Get some ideas first."); return; }
  try { await navigator.clipboard.writeText(ideasText(last, citySelect.value)); say("Ideas copied."); track("ideas_copied"); }
  catch { say("Couldn't copy here. Select the ideas and copy them instead."); }
});
const pageUrl = `${location.origin}/date-ideas/?utm_source=ideas_share`;
$("share").addEventListener("click", async () => {
  track("ideas_shared");
  if (navigator.share) { try { await navigator.share({ title: "First-date ideas", text: "Free first-date ideas for Indian cities:", url: pageUrl }); } catch { /* closed */ } return; }
  try { await navigator.clipboard.writeText(pageUrl); say("Link copied."); } catch { say(pageUrl); }
});
$("wa").href = `https://wa.me/?text=${encodeURIComponent(`Free first-date ideas for Indian cities: ${pageUrl}`)}`;
$("wa").addEventListener("click", () => track("ideas_shared"));
for (const link of document.querySelectorAll('a[href^="/app/"]')) link.addEventListener("click", () => track("ideas_app_opened"));
