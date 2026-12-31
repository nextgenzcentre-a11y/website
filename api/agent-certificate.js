// Certificate issuance uses only protected recruitment records and an explicitly
// allowlisted, verified Firebase administrator. A signed agreement must be
// individually reviewed and attested. A public code exposes no contact details.
import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto';
import {adminIdentity,clean,validId,newPrivateStore} from '../server/agent-private-store.mjs';
import {DEFAULT_POLICY} from '../server/agent-commission-engine.mjs';
import {queueNotification,dispatchNotifications} from '../server/agent-notifications.mjs';
const VERSION=1;

function validDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const n=new Date(s+'T00:00:00Z');return !Number.isNaN(+n)&&n.toISOString().slice(0,10)===s;
}
function validated(body,today,request){
 if(!request||request.type!=='agent'||request.status!=='approved'||request.id!==body.applicationId||!request.agentRecruitment||typeof request.applicantUid!=='string'||!request.applicantUid)return null;
 const name=clean(request.name,120),organisation=clean(request.agentRecruitment.organisation??'',120,true);
 const agreementReference=clean(body.agreementReference,120);
 const {signedDate,effective,expires}=body;
 if(!name||organisation===null||!agreementReference||body.confirmed!==true||body.commissionTermsConfirmed!==true||body.policyVersion!==DEFAULT_POLICY.version||
 !['individual','organisation'].includes(request.agentRecruitment.kind)||
 (request.agentRecruitment.kind==='organisation'&&!organisation)||(request.agentRecruitment.kind==='individual'&&organisation)||
 !validDate(signedDate)||!validDate(effective)||!validDate(expires)||signedDate>today||effective<signedDate||effective>today||expires<today||expires<effective)return null;
 return {name,organisation,effective,expires,signedDate,agreementReference};
}
function sign(payload,key){
 const content=Buffer.from(JSON.stringify(payload),'utf8').toString('base64url');
 return content+'.'+createHmac('sha256',key).update(content).digest('base64url');
}
function verify(code,key){
 if(typeof code!=='string'||code.length>1800||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(code))return null;
 const [content,sig]=code.split('.');
 const actual=Buffer.from(sig,'base64url'),expected=createHmac('sha256',key).update(content).digest();
 if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return null;
 try{
  const p=JSON.parse(Buffer.from(content,'base64url').toString('utf8'));
  return p.v===VERSION&&clean(p.name,120)&&clean(p.organisation,120,true)!==null&&/^NGC-R-[a-f0-9-]{36}$/.test(p.reference)&&validDate(p.effective)&&validDate(p.expires)&&p.expires>=p.effective?p:null;
 }catch{return null;}
}
function todayMY(){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const get=k=>parts.find(x=>x.type===k)?.value;return get('year')+'-'+get('month')+'-'+get('day');
}
const publicCert=c=>({reference:c.reference,name:c.name,organisation:c.organisation,effective:c.effective,expires:c.expires,code:c.code});
export function createHandler(opts={}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  if(req.method!=='POST')return res.status(405).json({message:'Method not allowed.'});
  let b=req.body;if(typeof b==='string'){if(b.length>5000)return res.status(413).json({message:'Request too large.'});try{b=JSON.parse(b);}catch{return res.status(400).json({message:'Invalid JSON.'});}}
  if(!b||typeof b!=='object'||Array.isArray(b))return res.status(400).json({message:'Invalid request.'});
  const key=opts.key??process.env.NEXTGENZ_AGENT_CERTIFICATE_SIGNING_KEY;
  if(typeof key!=='string'||Buffer.byteLength(key)<32)return res.status(503).json({message:'Certificate system is not configured.'});
  const today=opts.today??todayMY();
  try{
   if(b.action==='verify'){
    const p=verify(b.code,key);if(!p)return res.status(404).json({message:'Invalid or unrecognised verification code.'});
    const store=await (opts.store||newPrivateStore)(),row=await store.byCertificate(p.reference),c=row?.certificate;
    if(!c||c.code!==b.code||row.status!=='approved')return res.status(404).json({message:'Certificate issuance not found.'});
    const status=c.revoked?'revoked':today>c.expires?'expired':today<c.effective?'not yet effective':'active';
    return res.status(200).json({valid:true,reference:c.reference,name:c.name,organisation:c.organisation,effective:c.effective,expires:c.expires,dateStatus:status,notice:'Signed issuance and current stored status checked. This is not employment, a government or university approval.'});
   }
   const admin=await (opts.adminIdentity||adminIdentity)(req);if(!admin)return res.status(403).json({message:'Authorised certificate administrator required.'});
   if(!validId(b.applicationId)||!['issue','download'].includes(b.action))return res.status(400).json({message:'Invalid request.'});
   const store=await (opts.store||newPrivateStore)(),{data,etag}=await store.get(b.applicationId);
   if(!data||data.status!=='approved')return res.status(404).json({message:'Approved application not found.'});
   if(b.action==='download'){
    if(!data.certificate||data.certificate.revoked)return res.status(409).json({message:'No non-revoked issued certificate.'});
    return res.status(200).json(publicCert(data.certificate));
   }
   if(data.certificate)return res.status(409).json({message:'An issuance already exists. Download the existing certificate or contact management if it was revoked.'});
   const fields=validated(b,today,data);
   if(!fields)return res.status(400).json({message:'Review the approved request, actual signed agreement reference, dates and confirmation of the signed commission policy.'});
   const pub={v:VERSION,reference:'NGC-R-'+randomUUID(),name:fields.name,organisation:fields.organisation,effective:fields.effective,expires:fields.expires};
   const certificate={...pub,code:sign(pub,key),agreementReference:fields.agreementReference,signedDate:fields.signedDate,commissionPolicy:{...DEFAULT_POLICY},issuedBy:admin.uid,issuedAt:new Date().toISOString(),revoked:false};
   const next=queueNotification({...data,certificate},'issued');
   if(!await store.update(data.id,etag,next))return res.status(409).json({message:'Application changed; reload and try again.'});
   const notification=await dispatchNotifications(store,data.id,'issued',{send:opts.notifySend,now:opts.notifyNow});
   return res.status(200).json({...publicCert(certificate),notification});
  }catch{return res.status(503).json({message:'Protected certificate system or database rules are unavailable. No new certificate was confirmed.'});}
 };
}
export default createHandler();
