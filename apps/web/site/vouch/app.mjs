import { mountFriendShare } from "/friend-share.mjs";
import { buildVouch, MAX_LINE, MAX_QUALITIES, QUALITIES, RELATIONS, shareLink } from "./core.mjs";

// Anonymous step counts for the owner's Metrics, once per page load each. Only the
// step name is sent; names, choices and words never leave this page.
const sent = new Set();
function track(e) {
  if (sent.has(e) || navigator.webdriver) return;
  sent.add(e);
  try { navigator.sendBeacon?.("/v/", new Blob([JSON.stringify({ p: "/vouch/", e })], { type: "text/plain" })); } catch { /* counting is optional */ }
}

const $ = (id) => document.getElementById(id);
const status = $("status");
const say = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };

function chip(type, name, value, label) {
  const wrap = document.createElement("label");
  const input = document.createElement("input");
  input.type = type; input.name = name; input.value = value;
  wrap.append(input, document.createTextNode(label));
  return wrap;
}
$("relations").append(...RELATIONS.map((r) => chip("radio", "relation", r.id, r.label)));
$("qualities").append(...QUALITIES.map((q) => chip("checkbox", "quality", q.id, q.label)));

// At most MAX_QUALITIES ticks: the rest wait until one is unticked.
const boxes = [...document.querySelectorAll('input[name="quality"]')];
const limit = () => { const n = boxes.filter((b) => b.checked).length; for (const b of boxes) b.disabled = !b.checked && n >= MAX_QUALITIES; };
boxes.forEach((b) => b.addEventListener("change", limit));

const line = $("line");
line.maxLength = MAX_LINE;
line.addEventListener("input", () => { $("line-count").textContent = `${line.value.length}/${MAX_LINE}`; });

let message = "";
$("vouch-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const result = buildVouch({
    name: $("name").value,
    relation: document.querySelector('input[name="relation"]:checked')?.value,
    qualities: boxes.filter((b) => b.checked).map((b) => b.value),
    line: line.value
  });
  if (!result.ok) { say(result.problems.join(" ")); return; }
  status.textContent = "";
  message = `${result.message}\n\nMake one for a friend: ${shareLink(location.origin)}`;
  $("vouch-line").textContent = result.profileLine;
  $("wa").href = `https://wa.me/?text=${encodeURIComponent(message)}`;
  $("result").hidden = false;
  $("result-title").focus();
  track("vouch_created");
});

async function copy() {
  try { await navigator.clipboard.writeText(message); say("Copied. Send it to your friend."); }
  catch { say("Couldn't copy here. Select the text and copy it instead."); }
  track("vouch_copied");
}
$("copy").addEventListener("click", copy);
$("send").addEventListener("click", async () => {
  if (navigator.share) {
    try { await navigator.share({ text: message }); track("vouch_shared"); } catch { /* closed the share sheet */ }
  } else await copy();
});
$("wa").addEventListener("click", () => track("vouch_shared"));
document.addEventListener("click", (event) => {
  const a = event.target.closest?.("a[href]");
  if (a && new URL(a.href, location.href).pathname.startsWith("/app/")) track("vouch_app_opened");
});

mountFriendShare(document.getElementById("friend-share"), { campaign: "vouch", onShared: () => track("vouch_shared") });
