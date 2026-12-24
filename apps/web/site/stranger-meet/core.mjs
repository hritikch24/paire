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

/**
 * Two dated skins of the same Stranger Meet window (same plans, same cities, same server): Christmas
 * (24 to 26 Dec) and New Year (30 Dec to 2 Jan), India time. Between them the page shows the standard
 * edition. Only words and colours change: no new plan, no event, nothing hosted.
 */
export const EDITIONS = {
  christmas: {
    id: 'christmas', from: '2026-12-24', to: '2026-12-26', path: 'christmas/', label: 'Christmas edition',
    title: 'Stranger Meet: Christmas days on Paire',
    heading: 'A Christmas plan, <em>for two.</em>',
    lede: 'Lights walk, dinner or chai: pick the plans you’d enjoy and your city. If another adult there picked the same, Paire introduces you. You each choose whether to connect.',
    shareText: 'Stranger Meet on Paire, Christmas days: pick a plan and a city, and if another adult there picked the same, you’re introduced. 18+, free to join.',
    openers: [
      'Lights walk or chai: which plan made you pick it?',
      'Plum cake, gajar halwa or hot chocolate: what’s your winter order?',
      'Best lit-up street you’ve seen in the city this week?',
      'Quiet Christmas or see-everything Christmas: which are you?',
      'If we picked one public spot for a chai, where would you choose?'
    ]
  },
  newyear: {
    id: 'newyear', from: '2026-12-30', to: '2027-01-02', path: 'new-year/', label: 'New Year edition',
    title: 'Stranger Meet: New Year edition on Paire',
    heading: 'Ring in 2027 <em>with a plan.</em>',
    lede: 'Countdown, dinner, a lights walk or a party you already know about: pick the plans you’d enjoy and your city. If another adult there picked the same, Paire introduces you.',
    shareText: 'Stranger Meet on Paire, New Year edition: pick a plan and a city, and if another adult there picked the same, you’re introduced. 18+, free to join.',
    openers: [
      'Countdown in a crowd or dinner before midnight: which are you?',
      'One thing you’re happy to leave behind in 2026?',
      'A small plan you’d like to try in 2027?',
      'Resolutions: do you make them, or skip them?',
      'Best place for a chai after midnight that’s busy and public?'
    ]
  }
};

/** The standard edition (20 to 23 and 27 to 29 Dec): the copy already in the static page. */
export const STANDARD = {
  id: 'standard', path: '', label: 'New Year edition',
  shareText: 'A free, optional New Year edition of Paire for adults 18+.',
  openers: [
    'Which plan did you pick, and why that one?',
    'Winter in the city: chai, coffee or hot chocolate?',
    'What’s one plan you’d like to say yes to before the year ends?'
  ]
};

/** Which skin today is, India time: 'christmas', 'newyear', 'standard', or 'closed' outside the window. */
export function editionFor(now = Date.now()) {
  if (campaignState(now) !== 'open') return 'closed';
  const today = istDate(now);
  for (const edition of Object.values(EDITIONS)) if (today >= edition.from && today <= edition.to) return edition.id;
  return 'standard';
}

/** The copy for today's skin (the standard copy outside the two dated editions). */
export const editionCopy = (now = Date.now()) => EDITIONS[editionFor(now)] ?? STANDARD;

/** Whole days from India's today to the last day, 2 January. */
export function daysLeft(now = Date.now()) {
  return Math.round((Date.parse(`${EDITION.lastDay}T00:00:00Z`) - Date.parse(`${istDate(now)}T00:00:00Z`)) / 86_400_000);
}

/** The "ends" pill: a calendar fact, shown on every open day. */
export function endsLabel(now = Date.now()) {
  const days = daysLeft(now);
  if (days > 1) return `Ends 2 Jan · ${days} days left`;
  if (days === 1) return 'Ends tomorrow, 2 Jan';
  if (days === 0) return 'Last day today';
  return 'Ended 2 Jan';
}

/** The four facts every Stranger Meet surface carries. */
export const DISCLOSURE = '18+ only · Paire is our own app · Sending messages is paid · Meet in public places';

/**
 * The link someone sends to a friend: this edition's page (its own preview card), tagged so the visit
 * counter can credit shares (utm_source=share).
 */
export function shareLink(origin, edition = 'standard') {
  const url = new URL(`/stranger-meet/${EDITIONS[edition]?.path ?? ''}`, origin);
  url.searchParams.set('utm_source', 'share');
  url.searchParams.set('utm_medium', 'friend');
  url.searchParams.set('utm_campaign', CAMPAIGN);
  if (EDITIONS[edition]) url.searchParams.set('utm_content', edition);
  return url.toString();
}

/** The two anonymous actions this page counts (see TOOL_EVENTS in firebase/functions/src/lib/metrics.ts). */
export const EVENTS = ['meet_app_opened', 'meet_shared'];
