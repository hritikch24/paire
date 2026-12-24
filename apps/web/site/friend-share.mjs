/**
 * "Send Paire to a single friend": one tap on a result screen (Date Duet, Vouch). The native share sheet where
 * there is one, otherwise copy the link. The link is Paire's home page tagged utm_source=share, so the visit
 * counter can credit it; nothing the visitor typed or chose goes with it.
 */
export const FRIEND_TEXT = 'Paire: a dating app for adults 18+ where every like can carry a note. Free to join and match; sending messages is paid. Thought of you.';
export const FRIEND_DISCLOSURE = '18+ only · Paire is our own app · Sending messages is paid · Meet in public places';

const TAG = /^[a-z0-9-]{1,30}$/;
/** The home page, tagged utm_source=share&utm_medium=friend&utm_campaign=<tool>. */
export function friendLink(origin, campaign) {
  const url = new URL('/', origin);
  url.searchParams.set('utm_source', 'share');
  url.searchParams.set('utm_medium', 'friend');
  if (TAG.test(String(campaign ?? ''))) url.searchParams.set('utm_campaign', campaign);
  return url.toString();
}

/** Wires the buttons inside an element made of [data-friend-share], [data-friend-copy] and [data-friend-status]. */
export function mountFriendShare(box, { campaign, onShared = () => {} } = {}) {
  if (!box || typeof document === 'undefined') return;
  const url = friendLink(location.origin, campaign);
  const status = box.querySelector('[data-friend-status]');
  const say = (text) => { if (status) { status.textContent = ''; requestAnimationFrame(() => { status.textContent = text; }); } };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${FRIEND_TEXT} ${url}`); onShared(); say('Link copied. Send it to one friend who’s single.'); }
    catch { say('Couldn’t copy here. Share paire.in with them instead.'); }
  };
  box.querySelector('[data-friend-copy]')?.addEventListener('click', copy);
  box.querySelector('[data-friend-share]')?.addEventListener('click', async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title: 'Paire', text: FRIEND_TEXT, url }); onShared(); }
    catch (error) { if (error?.name !== 'AbortError') await copy(); }
  });
}
