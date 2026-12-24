import { beaconBody, CHIPS, compare, decode, drawResult, encode, lohriCopyOn, parentMessage, PICKS } from "./core.mjs";

// Anonymous step counts, once per page load each: the page and the step name only.
// Picks live in the URL fragment (#), which browsers never send to a server.
const sent = new Set();
function track(e) {
  const body = beaconBody(e);
  if (!body || sent.has(e) || navigator.webdriver) return;
  sent.add(e);
  try { navigator.sendBeacon?.("/v/", new Blob([body], { type: "text/plain" })); } catch { /* counting is optional */ }
}

const $ = (id) => document.getElementById(id);
const status = $("status");
const say = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };

if (lohriCopyOn()) $("lohri").hidden = false;

const chips = $("chips");
chips.append(...CHIPS.map((chip) => {
  const wrap = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox"; input.name = "pick"; input.value = chip.id;
  const hi = document.createElement("small");
  hi.textContent = chip.hi;
  wrap.append(input, document.createTextNode(chip.en), hi);
  return wrap;
}));
const boxes = [...document.querySelectorAll('input[name="pick"]')];
const picked = () => boxes.filter((b) => b.checked).map((b) => b.value);
const update = () => {
  const n = picked().length;
  for (const b of boxes) b.disabled = !b.checked && n >= PICKS;
  $("count").textContent = `${n}/${PICKS} picked`;
  $("done").disabled = n !== PICKS;
  if (n) track("family_start");
};
boxes.forEach((b) => b.addEventListener("change", update));

let link = decode(location.hash);
let result = null;
if (location.hash && !link) say("This link looks changed or incomplete, so it can't be read. Start fresh below.");
if (link?.you && !link.parent) {
  $("pick-heading").textContent = "Your turn: pick 5 for them";
  $("pick-lede").textContent = "Someone sent you this. Pick the 5 things you'd want in a partner for them. You'll see where you agree after you pick.";
  $("done").textContent = "See where we agree";
}
if (link?.parent) show(compare(link.you, link.parent));
update();

function show(r) {
  result = r;
  $("headline").textContent = r.headline;
  $("both").textContent = r.both.length ? `Both picked: ${r.both.map((id) => CHIPS.find((c) => c.id === id).en).join(", ")}.` : "No overlap yet. That's a good conversation.";
  $("prompts").replaceChildren(...r.prompts.map((p) => { const li = document.createElement("li"); li.textContent = p; return li; }));
  $("result").hidden = false;
  $("result-title").focus();
}

$("done").addEventListener("click", () => {
  const mine = picked();
  if (mine.length !== PICKS) { say(`Pick exactly ${PICKS}.`); return; }
  if (link?.you && !link.parent) {
    link = { you: link.you, parent: mine };
    show(compare(link.you, link.parent));
    track("family_parent_done");
    return;
  }
  link = { you: mine, parent: null };
  const text = parentMessage(location.origin, mine);
  $("send").href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  $("send-box").hidden = false;
  $("send-heading").focus();
});

$("send").addEventListener("click", () => track("family_link_sent"));
$("copy-link").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(parentMessage(location.origin, link.you)); say("Copied. Paste it to Mummy or Papa."); track("family_link_sent"); }
  catch { say("Couldn't copy here. Use the WhatsApp button instead."); }
});

const resultLink = () => `${location.origin}/me-vs-family/?utm_source=family_result#${encode(link.you, link.parent)}`;
$("share-result").addEventListener("click", async () => {
  if (!result) return;
  const text = `${result.headline} on Me vs Mummy-Papa. See it: ${resultLink()}`;
  try {
    if (navigator.share) await navigator.share({ text });
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    track("family_result_shared");
  } catch { /* closed the share sheet */ }
});
$("save").addEventListener("click", () => {
  if (!result) return;
  const canvas = document.createElement("canvas");
  if (!drawResult(canvas, result)) { say("Image export isn't available here."); return; }
  canvas.toBlob(async (blob) => {
    if (!blob) { say("Couldn't make the image."); return; }
    const file = new File([blob], "me-vs-mummy-papa.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); track("family_result_shared"); } catch { /* closed */ }
      return;
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url; a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    say("Card saved.");
    track("family_result_shared");
  }, "image/png");
});
$("restart").addEventListener("click", () => {
  link = null; result = null;
  boxes.forEach((b) => { b.checked = false; });
  $("result").hidden = true; $("send-box").hidden = true;
  $("pick-heading").textContent = "Pick your 5";
  $("pick-lede").textContent = "What do you want in a partner? Pick exactly 5.";
  $("done").textContent = "Done, send to Mummy/Papa";
  history.replaceState(null, "", location.pathname);
  update();
});
document.addEventListener("click", (event) => {
  const a = event.target.closest?.("a[href]");
  if (a && new URL(a.href, location.href).pathname.startsWith("/app/")) track("family_cta_click");
});
