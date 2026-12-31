(()=>{'use strict';
 const add=(p,tag,text='',cls='')=>{const e=document.createElement(tag);if(text!=='')e.textContent=text;if(cls)e.className=cls;p.append(e);return e;};
 const money=v=>new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR',maximumFractionDigits:2}).format((Number.isSafeInteger(v)?v:0)/100);
 const rate=v=>Number.isSafeInteger(v)?(v/100).toFixed(2).replace(/\.00$/,'')+'%':'—';
 const today=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),get=(k)=>p.find(x=>x.type===k)?.value;return get('year')+'-'+get('month')+'-'+get('day');};
 const positiveMoney=(v,allowNegative=false)=>{
  const s=String(v).trim(),m=/^([+-]?)([0-9]{1,7})(?:\.([0-9]{1,2}))?$/.exec(s);
  if(!m||(!allowNegative&&m[1]==='-'))throw Error('Enter a valid amount in MYR (up to two decimal places).');
  const n=Number(m[2])*100+Number((m[3]||'').padEnd(2,'0')),signed=m[1]==='-'?-n:n;
  if(!Number.isSafeInteger(signed)||n===0||n>100000000)throw Error('Amount must be non-zero and within the MYR 1,000,000 record limit.');
  return signed;
 };
 function metrics(parent,values){
  const row=add(parent,'div','','stats');
  for(const [label,value,negative] of values){const x=add(row,'div','','metric'+(negative?' negative':''));add(x,'span',label,'label');add(x,'strong',String(value));}
  return row;
 }
 function table(parent,headers,rows,label){
  const outer=add(parent,'div','','ledger-wrap');outer.tabIndex=0;outer.setAttribute('role','region');outer.setAttribute('aria-label',label);const tb=add(outer,'table','','ledger-table');
  const thead=add(tb,'thead'),tr=add(thead,'tr');for(const h of headers){const th=add(tr,'th',h.label,h.amount?'amount':'');th.scope='col';}
  const body=add(tb,'tbody');
  for(const values of rows){const tr=add(body,'tr');values.forEach((v,i)=>{const data=typeof v==='object'&&v!==null?v:{text:String(v)},h=headers[i];const td=add(tr,'td',data.text,(h.amount?'amount ':'')+(data.cls||''));td.dataset.label=h.label;});}
  return tb;
 }
 const policyText=policy=>policy?'40% of retained provider commission for qualifying students 1–10, 60% from qualifying student 11 onward, within each contract year. Rates are locked when the first cleared provider receipt is recorded. Fully reversed enrolments do not count toward future awards; existing rates do not change.':'No signed commission policy is recorded for this appointment.';
 function render(parent,statement,{admin=false}={}){
  const s=statement||{entries:[],periods:{},totals:{}},t=s.totals||{};
  add(parent,'p',policyText(s.policy),'notice');
  metrics(parent,[['Net commission received',money(t.netCents)],['Agent commission earned',money(t.earnedCents)],['Payments recorded',money(t.paidCents)],['Balance (negative = reconcile)',money(t.balanceCents),t.balanceCents<0]]).classList.add('financial');
  add(parent,'h3','Contract-year counts');
  const periods=Object.entries(s.periods||{});
  if(!periods.length)add(parent,'p','No qualifying receipts recorded yet.','hint');
  else for(const [start,p] of periods.sort((a,b)=>b[0].localeCompare(a[0])))add(parent,'p',start+' anniversary · '+p.qualifiedCount+' qualifying student(s) · '+money(p.earnedCents)+' earned','hint');
  add(parent,'h3','Enrolment ledger');
  if(!s.entries?.length)add(parent,'p','No enrolment ledger entries.','hint');
  else table(parent,[{label:'Internal reference'},{label:'First receipt / contract year'},{label:'Sequence / tier at award'},{label:'Net received',amount:true},{label:'Agent earned',amount:true},{label:'Paid',amount:true},{label:'Balance',amount:true},{label:'Status'}],
   s.entries.map(e=>[{text:e.studentRef,cls:'text-break'},e.firstReceiptDate+' / '+e.contractYear,'#'+e.ordinal+' · '+rate(e.rateBps)+' (qualifying '+e.qualifiedCountAtAward+')',money(e.netCents),money(e.earnedCents),money(e.paidCents),{text:money(e.balanceCents),cls:e.balanceCents<0?'negative':e.balanceCents===0?'positive':''},e.qualifying?e.paymentStatus:'Reversed / '+e.paymentStatus]),'Recruiter assigned enrolment and commission statement');
  if(admin&&s.events?.length){
   const d=add(parent,'details');add(d,'summary','Audit history ('+s.events.length+')');
   table(d,[{label:'Event reference'},{label:'Student'},{label:'Recorded action'},{label:'Verified event date'},{label:'Earned after',amount:true},{label:'Paid after',amount:true},{label:'Adjustment reason'}],
    s.events.map(e=>[{text:e.eventRef,cls:'text-break'},e.studentRef,e.action,e.receivedDate||e.eventDate,money(e.earnedCentsAfter),money(e.paidCentsAfter),e.reason||'—']),'Private administrator audit events');
  }
 }
 window.NextGenzRecruitmentLedger=Object.freeze({add,money,rate,today,positiveMoney,metrics,table,render});
})();
