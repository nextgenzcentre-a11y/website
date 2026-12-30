/* Dated NaiBnB partner quotes, never a real-time API or an evergreen fixed rate. */
(function (root) {
  'use strict';
  const SOURCE='https://stay.naibnb.com/book/nextgenz-centr-bh3jec';
  const TOUR='https://my.matterport.com/show/?m=iJtcPPwN7DY';
  const MAX_AGE=24*60*60*1000;
  const dateOnly=/^\d{4}-\d{2}-\d{2}$/;
  const day=value=>{if(!dateOnly.test(value||''))return NaN;const utc=Date.parse(value+'T00:00:00Z');return Number.isFinite(utc)&&new Date(utc).toISOString().slice(0,10)===value?utc-8*60*60*1000:NaN;};
  const localDate=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',year:'numeric'});
  const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function rateFor(data,id,now=Date.now()){
    if(!data||data.schema!==1||data.currency!=='MYR'||data.source!==SOURCE||!Array.isArray(data.rows)||!Number.isFinite(now))return null;
    const checked=Date.parse(data.checkedAt),expires=Date.parse(data.expiresAt),start=day(data.checkIn),end=day(data.checkOut);
    if(![checked,expires,start,end].every(Number.isFinite)||now<checked||now>=expires||now>=start||expires<=checked||expires-checked>MAX_AGE||end<=start||!Number.isInteger(data.guests)||data.guests<1||data.guests>20||data.nights!==Math.round((end-start)/86400000))return null;
    const ids=new Set();for(const row of data.rows){if(!row||typeof row.id!=='string'||ids.has(row.id)||!Number.isInteger(row.priceSen)||row.priceSen<=0||row.priceSen>10000000||!['individual','category'].includes(row.scope))return null;ids.add(row.id);}
    const r=data.rows.find(row=>row.id===id);if(!r)return null;
    const first=localDate.format(start),last=localDate.format(end),sameMonth=data.checkIn.slice(0,7)===data.checkOut.slice(0,7);
    const range=sameMonth?first.split(' ')[0]+'–'+last:first+' – '+last;
    return {amount:`RM ${(r.priceSen/100).toFixed(2)} / night`,context:`${range} · ${data.guests} ${data.guests===1?'guest':'guests'} · checked ${localTime.format(checked)} MYT`,note:(r.scope==='individual'?'Example quote for an available unit. ':'Room-type quote. ')+'Cleaning fees and applicable taxes are separate. Recheck at booking.'};
  }
  if(typeof module==='object'&&module.exports)module.exports={rateFor};
  if(!root||!root.document)return;
  const doc=root.document;
  const cards=[...doc.querySelectorAll('[data-stay-rate]')];
  function render(data){for(const card of cards){const r=rateFor(data,card.dataset.stayRate);card.querySelector('[data-rate-value]').textContent=r?r.amount:'Check live prices';card.querySelector('[data-rate-context]').textContent=r?r.context:'Enter your travel dates on NaiBnB';card.querySelector('[data-rate-note]').textContent=r?r.note:'Rates and availability change with dates; separate fees and applicable taxes may apply.';card.classList.toggle('rate-verified',!!r);}}
  if(cards.length){let snapshot=null;fetch('/assets/stays/verified-rates.json',{credentials:'same-origin',cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Unavailable quote');return r.json();}).then(data=>{snapshot=data;render(snapshot);}).catch(()=>render(null));root.addEventListener('pageshow',()=>render(snapshot));setInterval(()=>render(snapshot),60000);}
  for(const button of doc.querySelectorAll('[data-tour-load]')){button.hidden=false;button.addEventListener('click',()=>{const host=button.closest('[data-tour]').querySelector('[data-tour-host]');if(!host||host.querySelector('iframe'))return;const frame=doc.createElement('iframe');frame.src=TOUR;frame.title='Matterport 360° tour of Agile Bukit Bintang unit C-26-13';frame.allow='fullscreen; xr-spatial-tracking';frame.allowFullscreen=true;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';host.appendChild(frame);host.hidden=false;button.hidden=true;frame.focus();});}
})(typeof window!=='undefined'?window:null);
