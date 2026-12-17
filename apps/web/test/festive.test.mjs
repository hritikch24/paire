import test from 'node:test';import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{expireCampaigns}from'../scripts/seasonal.mjs';
const page=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
const ist=(local)=>Date.parse(`${local}+05:30`);
const marquee=(html)=>html.match(/<div class="marquee"[\s\S]*?<\/div><\/div>/)?.[0]??'';

test('the Christmas & New Year section ships hidden, dated 20 Dec 2026 – 2 Jan 2027',()=>{
  assert.match(page,/<section id="festive"[^>]*data-campaign-from="2026-12-20"[^>]*data-campaign-until="2027-01-02"[^>]*\bhidden\b/);
  const items=page.match(/<(?:b|p|span)\b[^>]*data-campaign-item="festive"[^>]*>/g)??[];
  assert.equal(items.length,2,'hero ribbon and marquee item');
  for(const item of items)assert.match(item,/\bhidden\b/,'out of season nothing shows, even without JavaScript');
});

test('the build keeps it until 2 Jan IST and strips the section, ribbon and marquee item after',()=>{
  for(const now of[ist('2026-12-17T12:00:00'),ist('2027-01-02T23:59:59')])assert.match(expireCampaigns(page,now),/id="festive"/);
  const out=expireCampaigns(page,ist('2027-01-03T00:00:00'));
  assert.doesNotMatch(out,/festive/);
  assert.match(out,/FIND YOUR PAIRE/);
  assert.match(out,/A LITTLE MORE HUMAN/);
});

test('the expired Diwali campaign leaves nothing in the marquee',()=>{
  assert.doesNotMatch(marquee(page),/DIWALI/i);
});

test('an expired campaign removes only its own items',()=>{
  const html='<p data-campaign-item="old">Old <span>✦</span></p><b data-campaign-item="new" hidden>New</b><section id="old" data-campaign-until="2026-11-10">x</section><section id="new" data-campaign-from="2026-12-20" data-campaign-until="2027-01-02" hidden>y</section>';
  const out=expireCampaigns(html,ist('2026-12-21T09:00:00'));
  assert.doesNotMatch(out,/Old|id="old"/);
  assert.match(out,/data-campaign-item="new"/);
  assert.match(out,/id="new"/);
});

test('festive copy makes no counts, testimonials or event promises',()=>{
  const section=page.match(/<section id="festive"[\s\S]*?<\/section>/)[0];
  assert.match(section,/doesn’t host or organise anything/);
  assert.doesNotMatch(section,/\d+\s*(?:members|people|singles|users)|guarantee|only \d+ left/i);
});
