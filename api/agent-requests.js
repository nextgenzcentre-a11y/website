import {randomUUID} from 'node:crypto';
import {adminIdentity,applicantIdentity,validateApplication,validId,newPrivateStore} from '../server/agent-private-store.mjs';

import {queueNotification,dispatchNotifications,notificationSummary} from '../server/agent-notifications.mjs';
const CHANGE_TYPES=new Set(['contact','name','organisation','record','other']);
const validChangeId=id=>typeof id==='string'&&/^[0-9a-f]{32}$/.test(id);
const own=(r,a)=>r&&r.type==='agent'&&r.applicantUid===a.uid&&r.email===a.email;
const changeList=r=>Object.values(r?.changeRequests||{}).filter(x=>validChangeId(x?.id)&&CHANGE_TYPES.has(x.category)).map(({id,category,note,status,createdAt,reviewedAt})=>({id,category,note,status,createdAt,reviewedAt})).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
const notify=(opts,store,id,key)=>dispatchNotifications(store,id,key,{send:opts.notifySend,now:opts.notifyNow});

export function createHandler(opts={}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='POST')return res.status(405).json({message:'Method not allowed.'});
  let b=req.body;if(typeof b==='string'){if(b.length>5000)return res.status(413).json({message:'Request too large.'});try{b=JSON.parse(b);}catch{return res.status(400).json({message:'Invalid JSON.'});}}
  if(!b||typeof b!=='object'||Array.isArray(b))return res.status(400).json({message:'Invalid request.'});
  try{
   if(b.action==='submit'){
    const applicant=await (opts.applicantIdentity||applicantIdentity)(req);
    if(!applicant)return res.status(401).json({message:'Your secure session is unavailable. Retry or prepare a local draft only.'});
    const data=validateApplication(b.data||{});if(!data)return res.status(400).json({message:'Please complete and validate every required field.'});
    if(applicant.email!==data.email)return res.status(403).json({message:'Use a verified Google account matching the application email.'});
    const store=await (opts.store||newPrivateStore)(),id=store.idFor(data.email);
    const record=queueNotification({id,type:'agent',status:'pending',applicantUid:applicant.uid,name:data.name,email:data.email,phone:data.phone,agentRecruitment:{kind:data.kind,organisation:data.organisation,country:data.country},consentVersion:'NGC-agent-2026-12-29',submittedAt:new Date().toISOString()},'submitted');
    if(!await store.create(id,record))return res.status(409).json({message:'A request may already exist for this email. Contact NEXTGENZ CENTRE about the existing application.'});
    const notification=await notify(opts,store,id,'submitted');
    return res.status(200).json({id,status:'pending',submittedAt:record.submittedAt,notification:{applicant:notification.applicant}});
   }
   if(b.action==='request-status'||b.action==='request-change'){
    const applicant=await (opts.applicantIdentity||applicantIdentity)(req);
    if(!applicant)return res.status(401).json({message:'Your secure session is unavailable.'});
    const store=await (opts.store||newPrivateStore)(),id=store.idFor(applicant.email);
    const {data,etag}=await store.get(id);
    if(!own(data,applicant))return res.status(404).json({message:'No recruitment application was found for your verified Google account.'});
    const requests=changeList(data);
    if(b.action==='request-status')return res.status(200).json({id,status:data.status,changeRequests:requests});
    // This is a request for human review, never an update to protected identity,
    // appointment, payment or commission records. Do not accept new emails/IDs.
    if(!CHANGE_TYPES.has(b.category)||typeof b.note!=='string')return res.status(400).json({message:'Choose a valid correction category and provide a short note.'});
    const note=b.note.trim().replace(/\s+/g,' ');
    if(note.length<5||note.length>400||/[\u0000-\u001f\u007f]/.test(note))return res.status(400).json({message:'Provide a 5–400 character description without sensitive documents or identification numbers.'});
    if(requests.length>=10)return res.status(409).json({message:'Please contact NEXTGENZ CENTRE directly about further corrections.'});
    if(requests.some(x=>x.status==='pending'))return res.status(409).json({message:'A correction request is already under review.'});
    const changeId=randomUUID().replace(/-/g,''),now=new Date().toISOString();
    const change={id:changeId,category:b.category,note,status:'pending',createdAt:now},key='change-requested-'+changeId;
    const next=queueNotification({...data,changeRequests:{...data.changeRequests,[changeId]:change}},'change-requested',key,now);
    if(!await store.update(id,etag,next))return res.status(409).json({message:'Record changed. Reload before retrying.'});
    const notification=await notify(opts,store,id,key);
    return res.status(200).json({change,notification:{applicant:notification.applicant}});
   }
   const admin=await (opts.adminIdentity||adminIdentity)(req);
   if(!admin)return res.status(403).json({message:'Authorised NextGenz administrator required.'});
   const store=await (opts.store||newPrivateStore)();
   if(b.action==='list'){
    const list=await store.list();
    // Only the authenticated allowlisted administrator receives private applicant contact details; never the signed code or agreement reference.
    return res.status(200).json({records:list.map(row=>{const {id,status,name,email,phone,agentRecruitment,submittedAt,certificate}=row;return {id,status,name,email,phone,agentRecruitment,submittedAt,notifications:notificationSummary(row,{now:opts.notifyNow?.()??Date.now()}),changeRequests:changeList(row),...(certificate?{certificate:{reference:certificate.reference,effective:certificate.effective,expires:certificate.expires,revoked:!!certificate.revoked}}:{})};})});
   }
   if(!validId(b.id)||!['approve','reject','revoke','review-change','retry-notifications'].includes(b.action))return res.status(400).json({message:'Invalid action or record.'});
   const {data,etag}=await store.get(b.id);if(!data)return res.status(404).json({message:'Application not found.'});
   if(b.action==='retry-notifications'){
    const entry=notificationSummary(data,{now:opts.notifyNow?.()??Date.now()}).find(x=>x.key===b.eventKey);
    if(!entry||!entry.retryable)return res.status(409).json({message:'No safely retryable notification. Reconcile provider status manually if necessary.'});
    return res.status(200).json({ok:true,notification:await notify(opts,store,b.id,entry.key)});
   }
   if(b.action==='review-change'){
    const current=validChangeId(b.changeId)&&data.changeRequests?.[b.changeId];
    if(!current||current.status!=='pending')return res.status(409).json({message:'No pending correction request to review.'});
    const now=new Date().toISOString(),key='change-reviewed-'+current.id;
    const next=queueNotification({...data,changeRequests:{...data.changeRequests,[current.id]:{...current,status:'reviewed',reviewedAt:now,reviewedBy:admin.uid}}},'change-reviewed',key,now);
    if(!await store.update(b.id,etag,next))return res.status(409).json({message:'Record changed. Reload and try again.'});
    return res.status(200).json({ok:true,notification:await notify(opts,store,b.id,key)});
   }
   if(b.action==='revoke'){
    if(!data.certificate||data.certificate.revoked)return res.status(409).json({message:'No current issuance to revoke.'});
    data.certificate={...data.certificate,revoked:true,revokedAt:new Date().toISOString(),revokedBy:admin.uid};
   }else{
    if(data.status!=='pending')return res.status(409).json({message:'Only pending requests can be reviewed.'});
    data.status=b.action==='approve'?'approved':'rejected';data.reviewedAt=new Date().toISOString();data.reviewedBy=admin.uid;
   }
   const event=b.action==='approve'?'approved':b.action==='reject'?'rejected':'revoked';
   const next=queueNotification(data,event);
   if(!await store.update(b.id,etag,next))return res.status(409).json({message:'Record changed. Reload and try again.'});
   return res.status(200).json({ok:true,notification:await notify(opts,store,b.id,event)});
  }catch{return res.status(503).json({message:'Protected recruitment storage is unavailable or not configured. No new application was confirmed; prepare a local draft or contact NEXTGENZ CENTRE.'});}
 };
}
export default createHandler();
