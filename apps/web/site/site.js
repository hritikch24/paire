const vibes = {
  slow: { title: 'Slow mornings.<br>Long conversations.', detail: 'A café, a walk, and nowhere to rush.', tags: ['Easygoing', 'Quality time', 'Chai person'] },
  music: { title: 'Same chorus.<br>One more encore.', detail: 'Live music, a shared playlist, and momos after.', tags: ['Live music', 'Spontaneous', 'Food trails'] },
  curious: { title: 'A good book.<br>A better detour.', detail: 'Swap recommendations. Wander a little longer.', tags: ['Curiosity', 'Bookshops', 'Thoughtful chats'] }
};
document.querySelectorAll('[data-vibe]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-vibe]').forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  const vibe = vibes[button.dataset.vibe];
  document.querySelector('#vibe-title').innerHTML = vibe.title;
  document.querySelector('#vibe-detail').textContent = vibe.detail;
  document.querySelector('#vibe-tags').replaceChildren(...vibe.tags.map(tag => { const node = document.createElement('span'); node.textContent = tag; return node; }));
}));

// Dated campaigns show only inside their window (India time): from data-campaign-from (optional)
// to data-campaign-until. Their extra bits elsewhere carry data-campaign-item="<section id>".
(() => {
  const today = new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
  document.querySelectorAll('[data-campaign-until]').forEach(section => {
    const open = (section.dataset.campaignFrom || '') <= today && today <= section.dataset.campaignUntil;
    section.hidden = !open;
    const id = section.id;
    if (!id) return;
    if (!open) document.querySelectorAll(`a[href="#${id}"]`).forEach(node => node.remove());
    document.querySelectorAll(`[data-campaign-item="${id}"]`).forEach(node => { node.hidden = !open; });
  });
})();

// Home page: count taps on any "open the app" link (anonymous, once per page load; see docs/growth/ANALYTICS_EVENTS.md).
(() => {
  if (location.pathname !== '/' || navigator.webdriver) return;
  let sent = false;
  document.addEventListener('click', event => {
    const link = event.target.closest && event.target.closest('a[href^="/app/"]');
    if (!link || sent) return;
    sent = true;
    const body = JSON.stringify({ p: '/', e: 'page_app_opened' });
    try { if (navigator.sendBeacon) navigator.sendBeacon('/v/', new Blob([body], { type: 'text/plain' })); else fetch('/v/', { method: 'POST', body, keepalive: true }); } catch (e) { /* counting is best effort */ }
  });
})();
