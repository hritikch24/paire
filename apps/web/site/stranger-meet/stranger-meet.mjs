import { appLink, campaignState, countdownLabel, editionCopy, editionFor, endsLabel, shareLink, statusLine } from './core.mjs';

const $ = (selector, root = document) => root.querySelector(selector);
const root = document.documentElement;

/* ---- Anonymous action counts for the owner's Metrics: only the step name is sent, once per page load each. ---- */
const sent = new Set();
function track(event) {
  if (sent.has(event) || navigator.webdriver) return;
  sent.add(event);
  try { navigator.sendBeacon?.('/v/', new Blob([JSON.stringify({ p: '/stranger-meet/', e: event })], { type: 'text/plain' })); } catch { /* counting is optional */ }
}

/* ---- The window is India time: the page tells the truth on every visit, even from an old build. ---- */
const state = campaignState();
root.dataset.meet = state === 'closed' ? 'closed' : 'open';
const line = statusLine();
const status = $('#campaign-status');
if (status) { status.dataset.state = line.state; status.textContent = line.text; }

if (state === 'closed') {
  document.title = 'Stranger Meet has ended | Paire';
  // One H1 on the page: the ended hero becomes the primary heading.
  for (const [selector, tag] of [['#hero-title', 'h2'], ['#closed-title', 'h1']]) {
    const current = $(selector);
    if (current && current.tagName.toLowerCase() !== tag) {
      const heading = document.createElement(tag);
      heading.id = current.id;
      heading.replaceChildren(...current.childNodes);
      current.replaceWith(heading);
    }
  }
} else {
  const countdown = $('#countdown');
  if (countdown) { countdown.textContent = countdownLabel(); countdown.hidden = false; }
  const ends = $('#ends');
  if (ends) ends.textContent = endsLabel();
}

/* ---- Edition skin (Christmas 24-26 Dec, New Year 30 Dec-2 Jan, India time): words and colours only. ---- */
const edition = editionFor();
const copy = editionCopy();
root.dataset.edition = edition;
if (edition === 'christmas' || edition === 'newyear') {
  const label = $('#edition-label'); if (label) label.textContent = copy.label;
  const heading = $('#hero-title'); if (heading) heading.innerHTML = copy.heading; // fixed copy from core.mjs, never user input
  const lede = $('#hero-lede'); if (lede) lede.textContent = copy.lede;
  document.title = copy.title;
}
const say = (node, text) => { if (node) { node.textContent = ''; requestAnimationFrame(() => { node.textContent = text; }); } };

/* ---- First lines: tap to copy. Copying stays in the browser; nothing is counted. ---- */
const openerList = $('#opener-list');
const openerStatus = $('#opener-status');
if (openerList && state !== 'closed') {
  openerList.replaceChildren(...copy.openers.map((text) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'opener'; button.textContent = text;
    item.append(button);
    return item;
  }));
  openerList.addEventListener('click', async (event) => {
    const button = event.target.closest?.('.opener');
    if (!button) return;
    try { await navigator.clipboard.writeText(button.textContent); say(openerStatus, 'Copied. Paste it after you both choose to connect.'); }
    catch { say(openerStatus, 'Couldn’t copy here. Select the line and copy it instead.'); }
  });
}

/* ---- Buttons into the app keep the visitor's own UTM tags, or tag the visit as coming from this page. ---- */
const href = appLink(location.search);
for (const link of document.querySelectorAll('[data-meet-join]')) {
  link.setAttribute('href', href);
  link.addEventListener('click', () => track('meet_app_opened'));
}

/* ---- Send to a single friend: the native sheet where there is one, otherwise copy the link. The shared link is
   this edition's page (its own preview card), tagged utm_source=share; nothing personal goes with it. ---- */
const share = $('#meet-share');
const copyButton = $('#meet-copy');
const shareStatus = $('#share-status');
if (share && state !== 'closed') {
  const url = shareLink(location.origin, edition);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(url); track('meet_shared'); say(shareStatus, 'Link copied. Send it to one friend who’s single.'); }
    catch { say(shareStatus, 'Couldn’t copy the link. Copy it from the address bar instead.'); }
  };
  share.hidden = false;
  if (copyButton) { copyButton.hidden = false; copyButton.addEventListener('click', copyLink); }
  share.addEventListener('click', async () => {
    if (!navigator.share) return copyLink();
    try { await navigator.share({ title: copy.title ?? 'Stranger Meet on Paire', text: copy.shareText, url }); track('meet_shared'); }
    catch (error) { if (error?.name !== 'AbortError') await copyLink(); }
  });
}
