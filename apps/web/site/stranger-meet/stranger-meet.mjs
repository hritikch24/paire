import { appLink, campaignState, countdownLabel, shareLink, statusLine } from './core.mjs';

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
}

/* ---- Buttons into the app keep the visitor's own UTM tags, or tag the visit as coming from this page. ---- */
const href = appLink(location.search);
for (const link of document.querySelectorAll('[data-meet-join]')) {
  link.setAttribute('href', href);
  link.addEventListener('click', () => track('meet_app_opened'));
}

/* ---- Share: the native sheet where there is one, otherwise copy the link. The shared link is this page, nothing personal. ---- */
const share = $('#meet-share');
const shareStatus = $('#share-status');
if (share && state !== 'closed') {
  share.hidden = false;
  share.addEventListener('click', async () => {
    const url = shareLink(location.origin);
    const say = (text) => { if (shareStatus) { shareStatus.textContent = ''; requestAnimationFrame(() => { shareStatus.textContent = text; }); } };
    try {
      if (navigator.share) { await navigator.share({ title: 'Stranger Meet · New Year edition on Paire', text: 'A free, optional New Year edition of Paire for adults 18+.', url }); track('meet_shared'); return; }
      await navigator.clipboard.writeText(url);
      track('meet_shared');
      say('Link copied.');
    } catch (error) {
      if (error?.name !== 'AbortError') say('Couldn’t share the link. Copy it from the address bar instead.');
    }
  });
}
