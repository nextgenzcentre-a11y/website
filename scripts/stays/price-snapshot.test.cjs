const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {gunzipSync} = require('node:zlib');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ratesPath='assets/stays/verified-rates.json';
const scriptPath='assets/stays/price-snapshot.js';
let source;
function load(){assert.ok(fs.existsSync(path.join(root,ratesPath)),'Missing verified rate snapshot');source=JSON.parse(read(ratesPath));return require(path.join(root,scriptPath));}
test('live quote data is exact, date-specific, and refuses stale or malformed prices',()=>{
 const api=load();const now=Date.parse('2026-12-30T15:00:00+08:00');
 assert.equal(api.rateFor(source,'NG-001-V04',now).amount,'RM 87.00 / night');
 assert.equal(api.rateFor(source,'NG-001-V02',now).amount,'RM 92.25 / night');
 assert.equal(api.rateFor(source,'NG-012-V07',now).amount,'RM 68.25 / night');
 assert.match(api.rateFor(source,'NG-001-V04',now).context,/5–6 Jan 2027.*2 guests.*30 Dec/);
 assert.equal(api.rateFor(source,'NG-001-V04',Date.parse(source.expiresAt)),null);
 assert.equal(api.rateFor(source,'NG-001-V04',Date.parse('2027-01-05T00:00:00+08:00')),null);
 assert.equal(api.rateFor(source,'NG-001-V04',Date.parse('2026-12-30T00:00:00+08:00')),null);
 assert.equal(api.rateFor(source,'unknown',now),null);
 const bad=structuredClone(source);bad.rows[0].priceSen=-1;assert.equal(api.rateFor(bad,'NG-001-V04',now),null);
 const ambiguous=structuredClone(source);ambiguous.rows.push(ambiguous.rows[0]);assert.equal(api.rateFor(ambiguous,'NG-001-V04',now),null);
 const wrongCurrency=structuredClone(source);wrongCurrency.currency='USD';assert.equal(api.rateFor(wrongCurrency,'NG-001-V04',now),null);
});
test('every mapped price has an exact catalogue category and published photo; no name-only ambiguous mapping',()=>{
 load();const catalogue=JSON.parse(gunzipSync(fs.readFileSync(path.join(__dirname,'rooms.json.gz')))).properties;
 for(const row of source.rows){const p=catalogue.find(p=>p.slug===row.property);assert.ok(p,row.property);const c=p.configurations.find(c=>c.code===row.id);assert.ok(c,row.id);assert.equal(c.name,row.type);assert.ok(fs.existsSync(path.join(root,'assets/stays/rooms',c.cover)));}
 assert.ok(!source.rows.some(r=>r.id==='NG-002-V01'||r.id==='NG-002-V08'),'Same-name Deluxe 1BR must not be mis-mapped');
});
test('generated hub and Agile property include safe quote and unit-specific tour',()=>{
 const hub=read('services/student-accommodation-malaysia/index.html');const agile=read('services/stays/agile-bukit-bintang.html');
 for(const html of [hub,agile]){assert.match(html,/no NextGenz markup/i);assert.match(html,/my\.matterport\.com\/show\/\?m=iJtcPPwN7DY/);assert.match(html,/C-26-13/);assert.match(html,/data-tour-load/);assert.match(html,/stay\.naibnb\.com\/book\/nextgenz-centr-bh3jec/);assert.doesNotMatch(html,/<iframe[^>]+src="https:\/\/my\.matterport\.com/i);}
 assert.match(hub,/data-stay-rate="NG-001-V04"/);assert.match(hub,/data-stay-rate="NG-012-V07"/);assert.match(agile,/data-stay-rate="NG-001-V02"/);assert.match(hub,/price-snapshot\.js/);
 assert.doesNotMatch(hub,/RM 87\.00/,'numeric price must be guarded at runtime');
});
