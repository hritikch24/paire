/**
 * Pure logic for the public Stranger Meet page (the New Year edition). No DOM access, so it can be
 * tested in Node. Mirrors the app (apps/muse-mobile/src/data/strangerMeet.ts) and the server
 * (firebase/functions/src/lib/newYear.ts): keep the dates and plan ids in step.
 * Nothing on the page is saved or sent anywhere except an anonymous count of two actions.
 */
export const EDITION = { id: 'newyear-2026', opensOn: '2026-12-20', lastDay: '2027-01-02', newYearsEve: '2026-12-31' };
export const PLANS = ['countdown', 'dinner', 'lights', 'party'];
/** The campaign tag every link out of this page carries unless the visitor arrived with their own. */
export const CAMPAIGN = 'stranger-meet-2026';
export const DEFAULT_SOURCE = 'stranger-meet';
export const APP_PATH = '/app/';
export const APP_QUERY = 'explore=newyear';

/** India's calendar date, "YYYY-MM-DD". */
export const istDate = (now = Date.now()) => new Date(now + 330 * 60_000).toISOString().slice(0, 10);

/** soon → open (20 Dec to 2 Jan IST) → closed. */
export function campaignState(now = Date.now()) {
  const today = istDate(now);
  return today < EDITION.opensOn ? 'soon' : today <= EDITION.lastDay ? 'open' : 'closed';
}

/** Whole days from India's today to New Year's Eve; negative once it has passed. */
export function daysToNewYearsEve(now = Date.now()) {
  return Math.round((Date.parse(`${EDITION.newYearsEve}T00:00:00Z`) - Date.parse(`${istDate(now)}T00:00:00Z`)) / 86_400_000);
}

/** A true line about the calendar, never about people. */
export function countdownLabel(now = Date.now()) {
  const days = daysToNewYearsEve(now);
  if (days > 1) return `${days} days to New Year's Eve`;
  if (days === 1) return "New Year's Eve is tomorrow";
  if (days === 0) return "It's New Year's Eve";
  return 'Happy New Year';
}

/** The status line under the hero. */
export function statusLine(now = Date.now()) {
  const state = campaignState(now);
  if (state === 'soon') return { state, text: 'Opens 20 December, India time.' };
  if (state === 'open') return { state, text: 'Open now through 2 January, India time.' };
  return { state, text: 'The New Year edition has ended.' };
}

const TAG = /^[A-Za-z0-9_-]{1,40}$/;
/**
 * Where the buttons go. Opens Stranger Meet in the app after sign-in and keeps the visitor's own UTM tags
 * (utm_source, utm_medium, utm_campaign, utm_content, utm_term) when they are plain words; otherwise it
 * tags the visit as coming from this page, so Paire's anonymous visit counts can tell where people came from.
 */
export function appLink(search = '') {
  let incoming;
  try { incoming = new URLSearchParams(String(search ?? '').slice(0, 400)); } catch { incoming = new URLSearchParams(); }
  const tag = (key, fallback) => { const value = incoming.get(key); return value && TAG.test(value) ? value : fallback; };
  const params = new URLSearchParams(APP_QUERY);
  params.set('utm_source', tag('utm_source', DEFAULT_SOURCE));
  params.set('utm_campaign', tag('utm_campaign', CAMPAIGN));
  for (const key of ['utm_medium', 'utm_content', 'utm_term']) { const value = tag(key, ''); if (value) params.set(key, value); }
  return `${APP_PATH}?${params}`;
}

/** The link someone shares: this page, tagged so the visit counter can credit shares. */
export function shareLink(origin) {
  const url = new URL('/stranger-meet/', origin);
  url.searchParams.set('utm_source', 'page-share');
  url.searchParams.set('utm_campaign', CAMPAIGN);
  return url.toString();
}

/** The two anonymous actions this page counts (see TOOL_EVENTS in firebase/functions/src/lib/metrics.ts). */
export const EVENTS = ['meet_app_opened', 'meet_shared'];
