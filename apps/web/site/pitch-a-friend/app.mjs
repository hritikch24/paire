import { beaconBody, buildPitch, consentOk, drawSlide, FIRST_DATES, GREEN_FLAGS, LIMITS, MAX_FLAGS, PAIRE_THEME, slides, whatsappText } from "./pitch-core.mjs";

// Anonymous step counts for the owner's Metrics, once per page load each. Only the page
// and the step name are sent; names, chips and words never leave this page.
const sent = new Set();
function track(e) {
  const body = beaconBody("/pitch-a-friend/", e);
  if (!body || sent.has(e) || navigator.webdriver) return;
  sent.add(e);
  try { navigator.sendBeacon?.("/v/", new Blob([body], { type: "text/plain" })); } catch { /* counting is optional */ }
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
$("flags").append(...GREEN_FLAGS.map((f) => chip("checkbox", "flag", f.id, f.label)));
$("dates").append(...FIRST_DATES.map((d) => chip("radio", "date", d.id, d.label)));

const boxes = [...document.querySelectorAll('input[name="flag"]')];
const limit = () => { const n = boxes.filter((b) => b.checked).length; for (const b of boxes) b.disabled = !b.checked && n >= MAX_FLAGS; };
boxes.forEach((b) => b.addEventListener("change", limit));
for (const [id, max] of [["name", LIMITS.name], ["custom", LIMITS.custom], ["good", LIMITS.goodToKnow], ["pitcher", LIMITS.pitcher]]) $(id).maxLength = max;

track("pitch_view");

// Step 1 -> 2: both consent boxes.
const consent = () => ({ adult: $("c-adult").checked, agreed: $("c-yes").checked });
const gate = () => { $("go").disabled = !consentOk(consent()); };
$("c-adult").addEventListener("change", gate);
$("c-yes").addEventListener("change", gate);
$("go").addEventListener("click", () => {
  if (!consentOk(consent())) { say("Tick both boxes first."); return; }
  $("step-form").hidden = false;
  $("step-consent").hidden = true;
  $("form-heading").focus();
  track("pitch_consent_ok");
});

let current = null;
const canvases = [];
$("pitch-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const result = buildPitch({
    consent: consent(),
    name: $("name").value,
    flags: boxes.filter((b) => b.checked).map((b) => b.value),
    custom: $("custom").value,
    firstDate: document.querySelector('input[name="date"]:checked')?.value,
    goodToKnow: $("good").value,
    pitcher: $("pitcher").value
  });
  if (!result.ok) { say(result.problems.join(" ")); return; }
  current = result.pitch;
  const deck = slides(current, PAIRE_THEME);
  const holder = $("slides");
  holder.replaceChildren();
  canvases.length = 0;
  deck.forEach((slide, index) => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `Slide ${index + 1}: ${slide.kicker.toLowerCase()}. ${slide.title}. ${slide.lines.join(" ")}`);
    drawSlide(canvas, slide, index, PAIRE_THEME);
    canvases.push(canvas);
    holder.append(canvas);
  });
  $("result").hidden = false;
  $("result-title").focus();
  say(result.notes.join(" "));
  track("pitch_generated");
});

const blobOf = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
async function files() {
  const blobs = await Promise.all(canvases.map(blobOf));
  return blobs.map((blob, i) => blob && new File([blob], `pitch-${i + 1}-of-5.png`, { type: "image/png" })).filter(Boolean);
}
async function download() {
  for (const file of await files()) {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url; a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  say("Saved 5 slides. Post them only where your friend said you could.");
  track("pitch_share_download");
}
$("share").addEventListener("click", async () => {
  if (!current) return;
  const list = await files();
  if (list.length === 5 && navigator.canShare?.({ files: list })) {
    try { await navigator.share({ files: list }); track("pitch_share_native"); } catch { /* closed the share sheet */ }
  } else await download();
});
$("download").addEventListener("click", () => { if (current) void download(); });
$("copy").addEventListener("click", async () => {
  if (!current) return;
  try { await navigator.clipboard.writeText(whatsappText(current, PAIRE_THEME)); say("Copied. Paste it into WhatsApp."); track("pitch_share_copy"); }
  catch { say("Couldn't copy here. Save the slides instead."); }
});
document.addEventListener("click", (event) => {
  const a = event.target.closest?.("a[href]");
  if (a && new URL(a.href, location.href).pathname.startsWith("/app/")) track("pitch_cta_click");
});
