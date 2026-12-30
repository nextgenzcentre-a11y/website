// Protected manual commission record-keeping only. Never initiates a money transfer.
import {adminIdentity,applicantIdentity,validId,newPrivateStore} from '../server/agent-private-store.mjs';
import {activeRecruiter,agentStatement,applyCommissionEvent,malaysiaToday,CommissionError} from '../server/agent-commission-engine.mjs';
export function createHandler(opts={}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  if(req.method!=='POST')return res.status(405).json({message:'Method not allowed.'});
  let b=req.body;if(typeof b==='string'){if(b.length>5000)return res.status(413).json({message:'Request too large.'});try{b=JSON.parse(b);}catch{return res.status(400).json({message:'Invalid JSON.'});}}
  if(!b||typeof b!=='object'||Array.isArray(b))return res.status(400).json({message:'Invalid request.'});
  const today=opts.today??malaysiaToday();
  try{
   if(b.action==='mine'){
    const identity=await (opts.applicantIdentity||applicantIdentity)(req);
    if(!identity)return res.status(403).json({message:'Verified Google sign-in required.'});
    const store=await (opts.store||newPrivateStore)(),id=store.idFor(identity.email),{data:agent}=await store.get(id);
    // Do not trust any client-supplied identity or record ID.
    if(!agent||String(agent.email).toLowerCase()!==identity.email||agent.applicantUid!==identity.uid||!activeRecruiter(agent,today))return res.status(403).json({message:'No active, signed recruitment appointment for this verified account. Contact NextGenz.'});
    const {data:ledger}=await store.commissionRead();
    // Recheck current appointment before disclosing even its own record.
    const {data:recheck}=await store.get(id);
    if(!recheck||String(recheck.email).toLowerCase()!==identity.email||recheck.applicantUid!==identity.uid||!activeRecruiter(recheck,today))return res.status(403).json({message:'Recruitment appointment is no longer active.'});
    const c=recheck.certificate;
    return res.status(200).json({name:recheck.name,certificate:{reference:c.reference,name:c.name,organisation:c.organisation,effective:c.effective,expires:c.expires,code:c.code},statement:agentStatement(ledger,recheck),appointmentStatus:'active'});
   }
   const admin=await (opts.adminIdentity||adminIdentity)(req);
   if(!admin)return res.status(403).json({message:'Authorised NextGenz administrator required.'});
   if(!validId(b.id)||!['admin-list','record-receipt','adjust','record-payment'].includes(b.action))return res.status(400).json({message:'Invalid action or recruiter reference.'});
   const store=await (opts.store||newPrivateStore)(),{data:agent}=await store.get(b.id);
   if(!agent||agent.type!=='agent')return res.status(404).json({message:'Recruiter record not found.'});
   const {data:ledger,etag}=await store.commissionRead();
   if(b.action==='admin-list')return res.status(200).json({statement:agentStatement(ledger,agent,{admin:true}),active:activeRecruiter(agent,today)});
   const result=applyCommissionEvent(ledger,agent,b,{today,adminUid:admin.uid});
   if(result.duplicate)return res.status(200).json({entry:result.entry,duplicate:true});
   // Only the management account records events; conditional write prevents double-credit under concurrent retries.
   if(!etag||!await store.commissionWrite(result.ledger,etag))return res.status(409).json({message:'Ledger changed. Reload and retry the same audit reference.'});
   return res.status(200).json({entry:result.entry,duplicate:false});
  }catch(e){return res.status(e instanceof CommissionError?e.status:503).json({message:e instanceof CommissionError?e.message:'Private commission ledger unavailable or not configured. No bookkeeping change was confirmed.'});}
 };
}
export default createHandler();
