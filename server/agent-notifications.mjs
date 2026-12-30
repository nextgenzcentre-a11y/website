// Server-only transactional recruitment outbox. Recipients derive from the
// protected record, never a request body. No credentials, certificates, phone,
// agreement/commission details or correction note are placed in an email.
import {validId} from './agent-private-store.mjs';
const OWNER='nextgenzcentre@gmail.com';
const FROM='NEXTGENZ CENTRE <admission@nextgenzcentre.space>';
const PORTAL='https://www.nextgenzcentre.space/recruiterportal';
const ADMIN='https://www.nextgenzcentre.space/agent-recruitment-admin.html';
const RETRY_WINDOW=20*60*60*1000; // Resend retains its keys for 24 hours.
const RETRY_GAP=60*1000;
const MAX_ATTEMPTS=3;
export const EVENT_TYPES=new Set(['submitted','approved','rejected','issued','revoked','change-requested','change-reviewed']);
const EVENT_RE=/^(submitted|approved|rejected|issued|revoked|change-requested-[0-9a-f]{32}|change-reviewed-[0-9a-f]{32})$/;
function eventType(key){return key?.startsWith('change-requested-')?'change-requested':key?.startsWith('change-reviewed-')?'change-reviewed':key;}
function fromEvent(key,type=eventType(key)){return typeof key==='string'&&EVENT_RE.test(key)&&EVENT_TYPES.has(type)&&eventType(key)===type;}
function safeMail(s){return typeof s==='string'&&s.length<=160&&/^[A-Za-z0-9.!#$%&'*+\-/=?^_`{|}~]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(s);}
function roleFields(){return {state:'pending',attempts:0};}
// Add the outbox event to the *same* conditional write that commits the state.
// Body and destination remain immutable for this event to permit safe provider retries.
export function queueNotification(record,event,key=event,at=new Date().toISOString()){
 if(!validId(record?.id)||!safeMail(record.email)||!fromEvent(key,event))throw Error('Invalid notification record.');
 const existing=record.notifications||{};
 if(existing[key])return record;
 return {...record,notifications:{...existing,[key]:{type:event,createdAt:at,recipient:record.email,applicant:roleFields(),owner:roleFields()}}};
}
const messages={
 submitted:{subject:'Recruitment application received',applicant:'We received your recruitment application. It is pending review; this is not an appointment. We will contact you about the agreement and next steps.',owner:'A new recruitment application was committed and awaits review.'},
 approved:{subject:'Recruitment application moved to agreement review',applicant:'Your application has moved to agreement review. This does not appoint you. The final signed agreement must be verified before a recruiter certificate can be issued.',owner:'A recruitment application moved to agreement review.'},
 rejected:{subject:'Recruitment application update',applicant:'Your recruitment application has not proceeded at this stage. Contact NEXTGENZ CENTRE privately if you need clarification.',owner:'A recruitment application was marked rejected.'},
 issued:{subject:'Recruiter certificate issued',applicant:'A recruiter certificate was issued after authorised agreement review. Sign in securely to view or download your certificate. This notice is not a certificate or admission decision.',owner:'An authorised recruiter certificate was issued.'},
 revoked:{subject:'Recruiter certificate status updated',applicant:'Your recruiter certificate has been revoked and associated protected access has ended. Contact NEXTGENZ CENTRE privately if you need clarification.',owner:'A recruiter certificate was revoked.'},
 'change-requested':{subject:'Recruitment correction request received',applicant:'We received your correction request. It is pending management review; no record has changed automatically. Sign in securely or contact NEXTGENZ CENTRE for clarification.',owner:'A recruiter application correction request was committed and awaits review.'},
 'change-reviewed':{subject:'Recruitment correction request reviewed',applicant:'Your correction request was reviewed. This acknowledgement does not confirm a change to your identity, agreement or commission records; contact NEXTGENZ CENTRE if details remain incorrect.',owner:'A recruiter application correction request was reviewed.'}
};
export function notificationMail(record,key,role){
 const event=record?.notifications?.[key],kind=messages[event?.type];
 if(!validId(record?.id)||!event||!fromEvent(key,event.type)||!safeMail(event.recipient)||!kind||!['applicant','owner'].includes(role))throw Error('Invalid notification.');
 const admin=role==='owner',message=admin?kind.owner:kind.applicant;
 return {idempotencyKey:'nextgenz/recruitment/v1/'+record.id+'/'+key+'/'+role,payload:{from:FROM,to:[admin?OWNER:event.recipient],reply_to:'admission@nextgenzcentre.space',subject:kind.subject,text:message+'\n\nApplication reference: '+record.id+'\n'+(key.startsWith('change-')?'Correction reference: '+key.slice(key.lastIndexOf('-')+1)+'\n':'')+'\n'+(admin?'Open recruitment administration: '+ADMIN:'Recruitment portal: '+PORTAL)+'\n\nNEXTGENZ CENTRE\nadmission@nextgenzcentre.space'}};
}
export async function sendRecruitmentEmail(mail,{fetchImpl=fetch,apiKey=process.env.RESEND_API_KEY}={}){
 if(!apiKey)return {ok:false,attempted:false};
 try{
  const r=await fetchImpl('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','Idempotency-Key':mail.idempotencyKey},body:JSON.stringify(mail.payload),signal:AbortSignal.timeout(6000)});
  if(!r.ok)return {ok:false,attempted:true};
  const data=await r.json().catch(()=>null);
  return {ok:typeof data?.id==='string'&&data.id.length>0,attempted:true};
 }catch{return {ok:false,attempted:true};}
}
const validTime=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
function canClaim(role,now){
 if(!role||role.state==='accepted'||!Number.isInteger(role.attempts)||role.attempts>=MAX_ATTEMPTS)return false;
 if(role.attempts===0&&role.state==='pending')return true;
 if(!validTime(role.firstAttemptAt)||!validTime(role.lastAttemptAt))return false;
 const elapsed=now-Date.parse(role.firstAttemptAt),gap=now-Date.parse(role.lastAttemptAt);
 // A remote timeout could mean accepted. Never attempt again once the provider's
 // idempotency retention might have expired; manual reconciliation only.
 return elapsed>=0&&elapsed<RETRY_WINDOW&&gap>=RETRY_GAP;
}
function publicRole(r,now){
 if(r?.state==='accepted')return 'accepted';
 if(r?.attempts>0&&(!validTime(r.firstAttemptAt)||now-Date.parse(r.firstAttemptAt)>=RETRY_WINDOW||r.attempts>=MAX_ATTEMPTS))return 'reconcile';
 return 'pending';
}
export function notificationSummary(record,{now=Date.now()}={}){
 return Object.entries(record?.notifications||{}).filter(([k,e])=>fromEvent(k,e?.type)).map(([key,e])=>({key,type:e.type,createdAt:e.createdAt,applicant:publicRole(e.applicant,now),owner:publicRole(e.owner,now),retryable:['applicant','owner'].some(role=>canClaim(e[role],now))}));
}
export function notificationOutcome(record,key,{now=Date.now()}={}){
 const n=notificationSummary(record,{now}).find(e=>e.key===key);
 return n?{applicant:n.applicant,owner:n.owner}: {applicant:'pending',owner:'pending'};
}
function withRole(record,key,role,val){return {...record,notifications:{...record.notifications,[key]:{...record.notifications[key],[role]:val}}};}
async function claim(store,id,key,role,now){
 for(let i=0;i<4;i++){
  const {data,etag}=await store.get(id),old=data?.notifications?.[key]?.[role];
  if(!canClaim(old,now))return null;
  const at=new Date(now).toISOString(),val={state:'sending',attempts:old.attempts+1,firstAttemptAt:old.firstAttemptAt||at,lastAttemptAt:at};
  const next=withRole(data,key,role,val);
  if(await store.update(id,etag,next))return {record:next,claim:val,old};
 }
 return null;
}
async function finish(store,id,key,role,claimed,outcome,now){
 for(let i=0;i<4;i++){
  const {data,etag}=await store.get(id),cur=data?.notifications?.[key]?.[role];
  if(!cur||cur.state!=='sending'||cur.attempts!==claimed.claim.attempts||cur.lastAttemptAt!==claimed.claim.lastAttemptAt)return false;
  // Missing API configuration is a definite no-send: retain the original claim
  // state/attempt count so a later configured deployment may send it safely.
  let nextRole=outcome.ok?{...cur,state:'accepted',acceptedAt:new Date(now).toISOString()}:outcome.attempted===false?claimed.old:{...cur,state:'pending'};
  if(await store.update(id,etag,withRole(data,key,role,nextRole)))return true;
 }
 return false;
}
export async function dispatchNotifications(store,id,key,{send=sendRecruitmentEmail,now=Date.now}={}){
 // Each role gets an individually persisted conditional claim. The transaction
 // is already committed; mail transport failures must never fabricate a failure.
 for(const role of ['applicant','owner']){
  let c;try{c=await claim(store,id,key,role,now());}catch{continue;}
  if(!c)continue;
  let result;try{result=await send(notificationMail(c.record,key,role));}catch{result={ok:false,attempted:true};}
  if(!result||typeof result.ok!=='boolean')result={ok:false,attempted:true};
  try{await finish(store,id,key,role,c,result,now());}catch{}
 }
 try{return notificationOutcome((await store.get(id)).data,key,{now:now()});}catch{return {applicant:'pending',owner:'pending'};}
}
