import { checkBio, EXAMPLES, MAX_CHARS, openers, PROMPTS, wordCount } from "./core.mjs";

// Anonymous step counts for the owner's Metrics, once per page load each. Only the
// step name is sent; the bio, topics and choices never leave this page.
const sent = new Set();
function track(e) {
  if (sent.has(e) || navigator.webdriver) return;
  sent.add(e);
  try { navigator.sendBeacon?.("/v/", new Blob([JSON.stringify({ p: "/dating-bio/", e })], { type: "text/plain" })); } catch { /* counting is optional */ }
}

const $ = (id) => document.getElementById(id);
const status = $("status");
const say = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };

async function copy(text, event) {
  try { await navigator.clipboard.writeText(text); say("Copied. Make it your own before you use it."); }
  catch { say("Couldn't copy here. Select the text and copy it instead."); }
  if (event) track(event);
}

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

// Checker
const bio = $("bio"), counter = $("counter"), results = $("results");
bio.maxLength = MAX_CHARS;
const updateCounter = () => { counter.textContent = `${wordCount(bio.value)} words · ${bio.value.length}/${MAX_CHARS}`; };
bio.addEventListener("input", updateCounter);
updateCounter();

$("check").addEventListener("click", () => {
  const report = checkBio(bio.value);
  results.replaceChildren();
  results.hidden = false;
  if (report.empty) { results.append(el("p", { class: "lede" }, "Paste or write your bio above, then check it.")); bio.focus(); return; }
  track("bio_checked");
  results.append(el("p", { class: "eyebrow" }, "YOUR BIO, CHECKED IN THIS BROWSER"));
  results.append(el("h2", { id: "results-title", tabindex: "-1" }, `${report.done} of ${report.total} writing checks look good`));
  if (report.warnings.length) {
    const box = el("div", { class: "warn", role: "note" });
    box.append(el("strong", {}, "Take this out before you publish"));
    box.append(el("p", {}, `Your bio seems to include ${report.warnings.join(", ")}. Keep contact and payment details for later, after you've got to know someone and feel safe sharing them.`));
    results.append(box);
  }
  const list = el("ul", { class: "checks" });
  for (const check of report.checks) {
    const item = el("li", { class: check.ok ? "ok" : "todo" });
    item.append(el("span", { class: "mark", "aria-hidden": "true" }, check.ok ? "✓" : "→"));
    const body = el("div");
    body.append(el("strong", {}, check.title));
    body.append(el("p", {}, check.tip));
    item.append(body);
    list.append(item);
  }
  results.append(list);
  if (report.hinglish) results.append(el("p", { class: "fine" }, "Writing in Hinglish? Good. Write the way you talk; it sounds more like you."));
  results.append(el("p", { class: "fine" }, "These are writing tips, not a score of you. Keep your own voice: the best bio sounds like a message from you."));
  $("results-title").focus({ preventScroll: false });
});

// Examples
const tabs = $("example-tabs"), exampleList = $("examples");
function showExamples(key) {
  for (const button of tabs.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.key === key));
  exampleList.replaceChildren();
  for (const line of EXAMPLES[key].lines) {
    const item = el("li");
    item.append(el("p", {}, line));
    const button = el("button", { type: "button", class: "ghost small" }, "Copy");
    button.addEventListener("click", () => copy(line, "bio_example_copied"));
    item.append(button);
    exampleList.append(item);
  }
}
for (const [key, { label }] of Object.entries(EXAMPLES)) {
  const button = el("button", { type: "button", "data-key": key, "aria-pressed": "false" }, label);
  button.addEventListener("click", () => showExamples(key));
  tabs.append(button);
}
showExamples("food");

// Prompts
const promptList = $("prompts");
for (const prompt of PROMPTS) {
  const item = el("li");
  item.append(el("span", {}, prompt));
  const button = el("button", { type: "button", class: "ghost small", "aria-label": `Copy prompt: ${prompt}` }, "Copy");
  button.addEventListener("click", () => copy(prompt, "bio_prompt_copied"));
  item.append(button);
  promptList.append(item);
}

// First messages
const openerList = $("openers");
$("opener-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const lines = openers($("opener-kind").value, $("opener-topic").value);
  openerList.replaceChildren();
  if (!lines.length) { openerList.append(el("li", {}, "Type something from their profile first, like “Hampi” or “masala dosa”.")); return; }
  for (const line of lines) {
    const item = el("li");
    item.append(el("span", {}, line));
    const button = el("button", { type: "button", class: "ghost small" }, "Copy");
    button.addEventListener("click", () => copy(line, "bio_prompt_copied"));
    item.append(button);
    openerList.append(item);
  }
});

// Share the page (never the bio) and the app link
const pageUrl = `${location.origin}/dating-bio/?utm_source=share`;
$("share").addEventListener("click", async () => {
  track("bio_shared");
  const text = "A free dating bio checker with examples for Indian dating apps. It runs in your browser:";
  if (navigator.share) { try { await navigator.share({ title: "Dating bio checker", text, url: pageUrl }); } catch { /* closed */ } return; }
  await copy(pageUrl);
});
$("wa").href = `https://wa.me/?text=${encodeURIComponent(`A free dating bio checker with examples for Indian dating apps: ${pageUrl}`)}`;
$("wa").addEventListener("click", () => track("bio_shared"));
for (const link of document.querySelectorAll('a[href^="/app/"]')) link.addEventListener("click", () => track("bio_app_opened"));
