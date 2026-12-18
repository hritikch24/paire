/**
 * Renders /c/<slug>/ campaign pages from apps/web/content/campaigns.mjs.
 * Every value is escaped; every link stays on paire.in; pages are noindex.
 */
import { CITY_PAGES, DISCLOSURE, FEATURES, phase, TOOLS } from "../content/campaigns.mjs";
import { FOOTER } from "./render-pages.mjs";

const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nice = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Page views use the campaign's link tag unless the visitor arrived with their own. */
function beacon(ref) {
  return `<script>(function(){try{if(navigator.webdriver)return;var q=new URLSearchParams(location.search),d=new Date(Date.now()+198e5).toISOString().slice(0,10),n=0;try{if(localStorage.getItem('paire_seen')!==d){localStorage.setItem('paire_seen',d);n=1}}catch(e){}var b=JSON.stringify({p:location.pathname,r:document.referrer,s:q.get('utm_source')||${JSON.stringify(ref)},f:q.has('fbclid')?1:0,g:q.has('gclid')?1:0,n:n});if(navigator.sendBeacon)navigator.sendBeacon('/v/',new Blob([b],{type:'text/plain'}))}catch(e){}})()</script>`;
}

export function renderCampaign(c, { origin, pixel = "", today }) {
  const tool = TOOLS[c.tool];
  const place = c.city ? CITY_PAGES[c.city] : null;
  const url = `${origin}/c/${c.slug}/`;
  const image = `${origin}${c.image ? `/c/images/${c.image}` : tool.image}`;
  const tag = encodeURIComponent(c.ref);
  const toolHref = `${tool.path}?utm_source=${tag}`;
  const appHref = `/app/?utm_source=${tag}`;
  const when = c.end ? `${nice(c.start)} to ${nice(c.end)}` : `From ${nice(c.start)}`;
  const state = phase(c, today);
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#3a1236">
<meta name="robots" content="noindex,follow"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(c.headline)} | Paire</title><meta name="description" content="${esc(c.description)}">
<link rel="canonical" href="${esc(url)}"><link rel="icon" href="/favicon.png" type="image/png"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/labs.css">
<meta property="og:site_name" content="Paire"><meta property="og:type" content="website"><meta property="og:title" content="${esc(c.headline)}"><meta property="og:description" content="${esc(c.description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(c.headline)}"><meta name="twitter:description" content="${esc(c.description)}"><meta name="twitter:image" content="${esc(image)}">
${pixel}${beacon(c.ref)}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav wrap"><a class="wordmark" href="/" aria-label="Paire home">paire<span>.</span></a><a class="button small" href="${esc(appHref)}" data-campaign-cta="app">Open Paire <span aria-hidden="true">↗</span></a></header>
<main id="main" class="studio wrap" data-start="${esc(c.start)}" data-end="${esc(c.end ?? "")}" data-state="${state}">
<div class="studio-intro"><p class="eyebrow">${esc([place?.label, when].filter(Boolean).join(" · ").toUpperCase())}</p><h1>${esc(c.headline)}</h1><p>${esc(c.description)}</p>
<p class="warn" id="campaign-notice"${state === "running" ? " hidden" : ""}>${state === "ended" ? "This campaign has ended. The free tool below still works." : `This campaign starts on ${esc(nice(c.start))}. The free tool below already works.`}</p></div>
<section class="card" aria-labelledby="what-heading">
<h2 id="what-heading">What you get</h2>
${c.points.length ? `<ul class="checks">${c.points.map((point) => `<li class="ok"><span class="mark" aria-hidden="true">✓</span><div><p>${esc(point)}</p></div></li>`).join("")}</ul>` : ""}
<div class="row"><a class="button" href="${esc(toolHref)}" data-campaign-cta="tool">${esc(tool.cta)} <span aria-hidden="true">→</span></a></div>
</section>
<section class="card" aria-labelledby="paire-heading">
<h2 id="paire-heading">About Paire</h2>
<p>${esc(FEATURES[c.feature])}</p>
${place ? `<p>More for your city: <a href="/${esc(place.page)}">Dating in ${esc(place.label)}</a>.</p>` : ""}
<div class="row"><a class="ghost" href="${esc(appHref)}" data-campaign-cta="app">Find your Paire ↗</a><a class="ghost" href="/safety/">Dating safety</a></div>
<p class="fine">${esc(DISCLOSURE)}</p>
</section>
</main>
${FOOTER}
<script>(function(){var m=document.getElementById('main'),t=new Date(Date.now()+198e5).toISOString().slice(0,10),s=m.dataset.start,e=m.dataset.end,n=document.getElementById('campaign-notice');if(t<s){n.hidden=false;n.textContent='This campaign starts soon. The free tool below already works.'}else if(e&&t>e){n.hidden=false;n.textContent='This campaign has ended. The free tool below still works.'}else if(m.dataset.state==='running'){n.hidden=true}var sent={};document.querySelectorAll('[data-campaign-cta]').forEach(function(a){a.addEventListener('click',function(){var e=a.dataset.campaignCta==='app'?'campaign_app_opened':'campaign_cta_clicked';if(sent[e]||navigator.webdriver)return;sent[e]=1;try{navigator.sendBeacon('/v/',new Blob([JSON.stringify({p:location.pathname,e:e})],{type:'text/plain'}))}catch(x){}})})})()</script>
<script src="/site.js"></script>
</body>
</html>
`;
}
