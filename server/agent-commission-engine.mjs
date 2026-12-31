// Private recruitment commission bookkeeping. No payment initiation or student PII.
// Policy snapshot belongs to the signed appointment; absent/unknown terms fail closed.
export const DEFAULT_POLICY=Object.freeze({
 version:'NGC-COMMISSION-2026-12-30-v1',currency:'MYR',
 tier1RateBps:4000,tier2RateBps:6000,threshold:10,
 basis:'net agency commission actually received and retained by NextGenz',
 period:'contract-year anniversary (MYT)',settlement:'monthly after cleared provider receipt, recorded manually',
 reversal:'same awarded rate; fully reversed enrolments excluded from future counts; no retroactive tier change'
});
const MAX_CENTS=100000000; // MYR 1m per enrolment, deliberately bounded.
const MAX_ENTRIES=5000,MAX_EVENTS=25000;
const owns=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export class CommissionError extends Error{constructor(message,status=409){super(message);this.status=status;}}
const fail=(message,status=409)=>{throw new CommissionError(message,status);};
const ref=value=>typeof value==='string'&&/^[A-Z][A-Z0-9-]{3,59}$/.test(value.trim().toUpperCase())?value.trim().toUpperCase():null;
const date=value=>{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value;
};
const cents=v=>Number.isSafeInteger(v)&&v>=0&&v<=MAX_CENTS;
const signedCents=v=>Number.isSafeInteger(v)&&v!==0&&Math.abs(v)<=MAX_CENTS;
const money=(n,rate)=>Number((BigInt(n)*BigInt(rate)+5000n)/10000n); // round half up to sen
const validPolicy=p=>!!p&&p.version===DEFAULT_POLICY.version&&p.currency==='MYR'&&p.tier1RateBps===4000&&p.tier2RateBps===6000&&p.threshold===10;
export function malaysiaToday(now=new Date()){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now), get=k=>p.find(x=>x.type===k)?.value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
export function contractYear(effective,on){
 if(!date(effective)||!date(on)||on<effective)return null;
 const [ey,m,d]=effective.split('-').map(Number),oy=Number(on.slice(0,4));
 const anniversary=y=>new Date(Date.UTC(y,m-1,Math.min(d,new Date(Date.UTC(y,m,0)).getUTCDate()))).toISOString().slice(0,10);
 const thisYear=anniversary(oy);
 return thisYear<=on?thisYear:oy>ey?anniversary(oy-1):null;
}
function signedRecruiter(a){
 const c=a?.certificate;
 return a?.type==='agent'&&a.status==='approved'&&typeof a.id==='string'&&typeof a.applicantUid==='string'&&a.applicantUid.length>0&&c&&date(c.effective)&&date(c.expires)&&date(c.signedDate)&&c.signedDate<=c.effective&&c.expires>=c.effective&&typeof c.agreementReference==='string'&&c.agreementReference.trim().length>=2&&validPolicy(c.commissionPolicy);
}
export function activeRecruiter(a,today=malaysiaToday()){
 return Boolean(date(today)&&signedRecruiter(a)&&a.certificate.revoked!==true&&a.certificate.effective<=today&&today<=a.certificate.expires);
}
export function createLedger(){return {schemaVersion:1,entries:{},events:{}};}
function state(l){
 if(l==null)return createLedger();
 if(l.schemaVersion!==1||!l.entries||!l.events||typeof l.entries!=='object'||typeof l.events!=='object'||Array.isArray(l.entries)||Array.isArray(l.events))fail('Commission ledger is unavailable or requires an administrator migration.',503);
 return l;
}
function entryView(e){
 const earnedCents=money(e.netCents,e.rateBps), balanceCents=earnedCents-e.paidCents;
 return {studentRef:e.studentRef,contractYear:e.contractYear,ordinal:e.ordinal,qualifiedCountAtAward:e.qualifiedCountAtAward,rateBps:e.rateBps,
  firstReceiptDate:e.firstReceiptDate,netCents:e.netCents,earnedCents,paidCents:e.paidCents,balanceCents,qualifying:e.netCents>0,
  paymentStatus:balanceCents<0?'reconciliation due':balanceCents===0?'settled':e.paidCents>0?'partially recorded':'unpaid'};
}
export function agentStatement(ledger,agent,{admin=false}={}){
 const l=state(ledger);
 const entries=Object.values(l.entries).filter(e=>e.agentId===agent.id).map(entryView).sort((a,b)=>a.contractYear.localeCompare(b.contractYear)||a.ordinal-b.ordinal);
 const totals={netCents:0,earnedCents:0,paidCents:0,balanceCents:0,qualifiedCount:0},periods={};
 for(const e of entries){
  const t=periods[e.contractYear]||={netCents:0,earnedCents:0,paidCents:0,balanceCents:0,qualifiedCount:0};
  for(const k of ['netCents','earnedCents','paidCents','balanceCents']){totals[k]+=e[k];t[k]+=e[k];}
  if(e.qualifying){totals.qualifiedCount++;t.qualifiedCount++;}
 }
 const out={policy:validPolicy(agent.certificate?.commissionPolicy)?{...DEFAULT_POLICY}:null,totals,periods,entries};
 if(admin)out.events=Object.values(l.events).filter(e=>e.agentId===agent.id).sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt)).map(e=>({...e}));
 return out;
}
export function applyCommissionEvent(ledger,agent,input,{today=malaysiaToday(),adminUid}={}){
 const l=state(ledger);
 if(!agent||!signedRecruiter(agent)||!date(today)||typeof adminUid!=='string'||!adminUid)fail('Verified signed appointment and authorised administrator required.');
 const action=input?.action,studentRef=ref(input?.studentRef),eventRef=ref(input?.eventRef);
 if(!['record-receipt','adjust','record-payment'].includes(action)||!studentRef||!eventRef||input.verified!==true)fail('Use an opaque student reference, unique audit reference and explicit verification.',400);
 let payload={action,agentId:agent.id,studentRef,eventRef};
 if(action==='record-receipt'){
  if(!activeRecruiter(agent,today))fail('Appointment is not active; no new qualifying receipt may be recorded.');
  const {receivedDate,netCents}=input;
  if(!date(receivedDate)||receivedDate>today||receivedDate<agent.certificate.effective||receivedDate>agent.certificate.expires||!cents(netCents)||netCents===0)fail('Enter a cleared positive MYR receipt dated within the appointment.',400);
  payload={...payload,receivedDate,netCents};
 }else{
  const {eventDate}=input;
  if(!date(eventDate)||eventDate>today)fail('Enter a valid verified event date.',400);
  if(action==='adjust'){
   const reason=typeof input.reason==='string'?input.reason.normalize('NFC').trim().replace(/\s+/g,' '):'';
   if(!signedCents(input.deltaCents)||reason.length<5||reason.length>160||/[\u0000-\u001f\u007f]/.test(reason))fail('A non-zero verified adjustment in sen and a concise non-PII reason are required.',400);
   payload={...payload,eventDate,deltaCents:input.deltaCents,reason};
  }else{
   if(!cents(input.amountCents)||input.amountCents===0)fail('Enter a verified positive manual payment in MYR sen.',400);
   payload={...payload,eventDate,amountCents:input.amountCents};
  }
 }
 const fingerprint=JSON.stringify(payload);
 if(owns(l.events,eventRef)){
  const old=l.events[eventRef];
  if(old.fingerprint!==fingerprint)fail('Audit reference already used for a different event.');
  const entry=l.entries[studentRef];if(!entry||entry.agentId!==agent.id)fail('Commission ledger entry unavailable.',503);
  return {ledger:l,entry:entryView(entry),duplicate:true};
 }
 if(Object.keys(l.events).length>=MAX_EVENTS)fail('Ledger has reached its review limit; contact the administrator to archive safely.',503);
 const next=structuredClone(l);let e=next.entries[studentRef];
 if(action==='record-receipt'){
  if(owns(next.entries,studentRef))fail('This qualifying student reference is already assigned. Record a verified adjustment instead of a duplicate.');
  if(Object.keys(next.entries).length>=MAX_ENTRIES)fail('Ledger has reached its review limit; archive safely before adding records.',503);
  const year=contractYear(agent.certificate.effective,payload.receivedDate);if(!year)fail('Receipt not in an eligible contract year.',400);
  const prior=Object.values(next.entries).filter(e=>e.agentId===agent.id&&e.contractYear===year);
  if(prior.some(e=>e.firstReceiptDate>payload.receivedDate))fail('A later receipt is already recorded in this contract year. Review chronological order before recording a backdated receipt.');
  const ordinal=Math.max(0,...prior.map(e=>e.ordinal))+1,qualifiedCountAtAward=prior.filter(e=>e.netCents>0).length+1;
  const rateBps=qualifiedCountAtAward<=DEFAULT_POLICY.threshold?DEFAULT_POLICY.tier1RateBps:DEFAULT_POLICY.tier2RateBps;
  e={studentRef,agentId:agent.id,contractYear:year,ordinal,qualifiedCountAtAward,rateBps,firstReceiptDate:payload.receivedDate,netCents:payload.netCents,paidCents:0,policyVersion:DEFAULT_POLICY.version};
  next.entries[studentRef]=e;
 }else{
  if(!e||e.agentId!==agent.id)fail('No owned qualifying ledger entry for this reference.',404);
  if(payload.eventDate<e.firstReceiptDate)fail('Adjustment or payment cannot precede the first cleared receipt.',400);
  if(action==='adjust'){
   const n=e.netCents+payload.deltaCents;
   if(!cents(n))fail('Adjustment would make the retained receipt negative or exceed the configured limit.',400);
   e.netCents=n; // original rate stays locked, even after a reversal.
  }else{
   const due=money(e.netCents,e.rateBps)-e.paidCents;
   if(due<=0||payload.amountCents>due)fail('Manual payment exceeds the positive earned balance; reconcile separately.');
   e.paidCents+=payload.amountCents;
  }
 }
 next.events[eventRef]={...payload,fingerprint,recordedAt:new Date().toISOString(),recordedBy:adminUid,rateBps:e.rateBps,earnedCentsAfter:money(e.netCents,e.rateBps),retainedCentsAfter:e.netCents,paidCentsAfter:e.paidCents};
 return {ledger:next,entry:entryView(e),duplicate:false};
}
