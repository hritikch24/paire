const istToday = (now) => new Date(now + 330 * 60_000).toISOString().slice(0, 10);

/** Remove an expired dated campaign before crawlers read the static page. */
export function expireCampaigns(html, now = Date.now()) {
  const today = istToday(now);
  const expired = [];
  html = html.replace(/<section\b([^>]*\bdata-(?:garba|campaign)-until="(\d{4}-\d{2}-\d{2})"[^>]*)>[\s\S]*?<\/section>/g, (block, attributes, until) => {
    if (today <= until) return block;
    const id = attributes.match(/\bid="([^"]+)"/)?.[1]; if (id) expired.push(id);
    return "";
  });
  for (const id of expired) {
    html = html.replace(new RegExp(`<a\\b[^>]*href="#${id}"[^>]*>[\\s\\S]*?<\\/a>`, "g"), "");
    // Bits of the campaign elsewhere on the page (hero ribbon, marquee item) go with it.
    html = html.replace(new RegExp(`<(b|p|span)\\b[^>]*data-campaign-item="${id}"[^>]*>[\\s\\S]*?<\\/\\1>`, "g"), "");
  }
  if (expired.includes("garba")) html = html.replace(/<b\b[^>]*data-garba-item[^>]*>[\s\S]*?<\/b>/g, "");
  return html;
}

export const DIWALI_LAST_DAY = "2026-11-10";
export const diwaliOpen = (now = Date.now()) => istToday(now) <= DIWALI_LAST_DAY;

/**
 * The Diwali Together page after 10 November IST: the campaign blocks (<!--open-->…<!--/open-->) are
 * removed, so crawlers never read "this Diwali" copy once it is over. Before then the page is unchanged.
 */
export function closeDiwali(html, now = Date.now()) {
  if (diwaliOpen(now)) return html;
  return html
    .replace(/<!--open-->[\s\S]*?<!--\/open-->/g, "")
    .replace(/<h2 id="closed-title">([\s\S]*?)<\/h2>/, '<h1 id="closed-title">$1</h1>')
    .replace(/<html\b/, '<html data-campaign="closed"');
}

export const STRANGER_MEET_LAST_DAY = "2027-01-02";
export const strangerMeetOpen = (now = Date.now()) => istToday(now) <= STRANGER_MEET_LAST_DAY;

const MEET_ENDED = { title: "Stranger Meet has ended | Paire", description: "Stranger Meet, the New Year edition of Paire, ran from 20 December to 2 January and has ended. Paire is still here for likes with notes and mutual matches." };

/**
 * The Stranger Meet page after 2 January IST: the open blocks (<!--meet-open-->…<!--/meet-open-->, incl. the
 * FAQ markup) are removed so crawlers never read "this New Year" copy once it is over. Before then the page is
 * unchanged. Only a page that carries the markers is touched.
 */
export function closeStrangerMeet(html, now = Date.now()) {
  if (strangerMeetOpen(now) || !html.includes("<!--meet-open-->")) return html;
  const openTitle = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  const openDescription = html.match(/<meta name="description" content="([^"]*)">/)?.[1];
  let out = html
    .replace(/<!--meet-open-->[\s\S]*?<!--\/meet-open-->/g, "")
    .replace(/<h2 id="closed-title">([\s\S]*?)<\/h2>/, '<h1 id="closed-title">$1</h1>')
    .replace('data-meet="open"', 'data-meet="closed"');
  if (openTitle) out = out.split(openTitle).join(MEET_ENDED.title);
  if (openDescription) out = out.split(openDescription).join(MEET_ENDED.description);
  return out.replace(/(<a class="btn btn-small btn-primary" href=")[^"]*(" data-meet-join>)/, "$1/app/$2");
}
