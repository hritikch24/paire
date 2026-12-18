import{readFileSync}from'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';
import{ACTIVITIES,validChoices,compareChoices,pack,unpack}from'../site/date-duet/core.mjs';import{expireCampaigns}from'../scripts/seasonal.mjs';
const p=(changes={})=>({activities:['chai','walk'],windows:['daylight'],budget:300,minutes:60,noise:'quiet',...changes});
test('mutual choices respect the lower cap and shorter length instead of manufacturing a score',()=>{const r=compareChoices(p({budget:800,minutes:90}),p({budget:0,minutes:30,noise:'either'}));assert.equal(r.ready,true);assert.equal(r.budget,0);assert.equal(r.minutes,30);assert.deepEqual(r.activities.map(x=>x.id),['walk']);assert(!Object.hasOwn(r,'score'));});
test('incompatible setting, window or activities stays unresolved',()=>{for(const b of[p({noise:'lively'}),p({windows:['evening']}),p({activities:['art']})])assert.equal(compareChoices(p(),b).ready,false);assert.equal(compareChoices(p({activities:['chai']}),p({activities:['chai'],budget:0})).ready,false);});
test('a park walk never becomes an early-evening blueprint',()=>{const a=p({activities:['walk'],windows:['evening']}),b=p({activities:['walk'],windows:['daylight','evening']});assert.equal(compareChoices(a,b).ready,false);assert.match(compareChoices(a,b).differences.join(' '),/daylight/);});
test('comparison is symmetric, deterministic and constrained by both sets of choices',()=>{for(const activity of ACTIVITIES){const a=p({activities:[activity.id],windows:['daylight','evening'],budget:800,minutes:90,noise:'either'}),b=p({activities:[activity.id],windows:['daylight'],budget:300,minutes:30});assert.deepEqual(compareChoices(a,b),compareChoices(b,a));const r=compareChoices(a,b);assert(r.activities.every(x=>a.activities.includes(x.id)&&b.activities.includes(x.id)));assert(r.windows.every(x=>a.windows.includes(x.id)&&b.windows.includes(x.id)));}});
test('only explicit preset values survive share-link encoding',()=>{for(const b of[undefined,p({activities:['books']})])assert.deepEqual(unpack(pack(p(),b)),{v:1,a:p(),...(b?{b}:{})});for(const bad of[p({email:'person@example.com'}),p({minutes:120}),p({budget:-1}),p({activities:['walk','walk']}),p({activities:[]}),p({windows:['midnight']}),p({noise:'anything'})]){assert.equal(validChoices(bad),false);assert.throws(()=>pack(bad));}});
test('malformed, oversized and unknown-version tokens are rejected',()=>{for(const token of['<img src=x onerror=alert(1)>','x'.repeat(901),'%bad','',btoa(JSON.stringify({v:2,a:p()})),btoa(JSON.stringify({v:1,a:p(),profile:'private-user'})),btoa(JSON.stringify({v:1,a:p(),b:null}))])assert.equal(unpack(token),null);});
test('expired campaigns and their navigation disappear from static HTML in IST',()=>{const html='<a href="#garba">Garba</a><section id="garba" data-garba-until="2026-10-20"><p>Pick tonight</p></section><section id="other">Keep me</section>';assert.equal(expireCampaigns(html,Date.parse('2026-10-20T18:29:59Z')),html);const out=expireCampaigns(html,Date.parse('2026-10-20T18:30:00Z'));assert(!out.includes('Pick tonight'));assert(!out.includes('href="#garba"'));assert(out.includes('Keep me'));});

test('shared Duet links carry a link tag and results point to the next free tools',()=>{
  const app=readFileSync(new URL('../site/date-duet/app.mjs',import.meta.url),'utf8');
  assert.match(app,/\/date-duet\/\?utm_source=\$\{b\?'duet_result':'duet_invite'\}#d=/);
  assert.match(app,/href="\/date-ideas\/"/);
  assert.match(app,/href="\/conversation-cards\/\?deck=first-dates"/);
});
