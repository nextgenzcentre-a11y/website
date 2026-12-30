import {adminIdentity,applicantIdentity,validateApplication,validId,newPrivateStore} from '../server/agent-private-store.mjs';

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
    const record={id,type:'agent',status:'pending',applicantUid:applicant.uid,name:data.name,email:data.email,phone:data.phone,agentRecruitment:{kind:data.kind,organisation:data.organisation,country:data.country},consentVersion:'NGC-agent-2026-12-29',submittedAt:new Date().toISOString()};
    if(!await store.create(id,record))return res.status(409).json({message:'A request may already exist for this email. Contact NEXTGENZ CENTRE about the existing application.'});
    return res.status(200).json({id,status:'pending',submittedAt:record.submittedAt});
   }
   const admin=await (opts.adminIdentity||adminIdentity)(req);
   if(!admin)return res.status(403).json({message:'Authorised NextGenz administrator required.'});
   const store=await (opts.store||newPrivateStore)();
   if(b.action==='list'){
    const list=await store.list();
    // Only the authenticated allowlisted administrator receives private applicant contact details; never the signed code or agreement reference.
    return res.status(200).json({records:list.map(({id,status,name,email,phone,agentRecruitment,submittedAt,certificate})=>({id,status,name,email,phone,agentRecruitment,submittedAt,...(certificate?{certificate:{reference:certificate.reference,effective:certificate.effective,expires:certificate.expires,revoked:!!certificate.revoked}}:{})}))});
   }
   if(!validId(b.id)||!['approve','reject','revoke'].includes(b.action))return res.status(400).json({message:'Invalid action or record.'});
   const {data,etag}=await store.get(b.id);if(!data)return res.status(404).json({message:'Application not found.'});
   if(b.action==='revoke'){
    if(!data.certificate||data.certificate.revoked)return res.status(409).json({message:'No current issuance to revoke.'});
    data.certificate={...data.certificate,revoked:true,revokedAt:new Date().toISOString(),revokedBy:admin.uid};
   }else{
    if(data.status!=='pending')return res.status(409).json({message:'Only pending requests can be reviewed.'});
    data.status=b.action==='approve'?'approved':'rejected';data.reviewedAt=new Date().toISOString();data.reviewedBy=admin.uid;
   }
   if(!await store.update(b.id,etag,data))return res.status(409).json({message:'Record changed. Reload and try again.'});
   return res.status(200).json({ok:true});
  }catch{return res.status(503).json({message:'Protected recruitment storage is unavailable or not configured. No new application was confirmed; prepare a local draft or contact NEXTGENZ CENTRE.'});}
 };
}
export default createHandler();
