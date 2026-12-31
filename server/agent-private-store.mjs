// Separate server-only Firebase Realtime Database path for new recruitment records.
// Never read or write the legacy browser-accessible /requests, /users or /students.
import {createSign,createHmac} from 'node:crypto';
const PROJECT='nextgenz-centre';
const BASE='https://nextgenz-centre-default-rtdb.asia-southeast1.firebasedatabase.app';
const PRIVATE='agentRecruitmentApplications';
const API_KEY='AIzaSyAdDwmCevroa5rKJ-GDDnUpIuXeI4K-2y0';
const tokenURL='https://oauth2.googleapis.com/token';
const b64=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
let cached;
export function adminList(){return new Set(String(process.env.NEXTGENZ_AGENT_CERTIFICATE_ADMIN_UIDS||'').split(',').map(s=>s.trim()).filter(Boolean));}
export async function adminIdentity(req,{allowed=adminList(),lookup=fetch}={}){
 const header=req.headers.authorization||'';
 if(typeof header!=='string'||!header.startsWith('Bearer ')||header.length>5000)return null;
 const idToken=header.slice(7);
 try{
  const claim=JSON.parse(Buffer.from(idToken.split('.')[1]||'','base64url').toString('utf8'));
  if(claim.aud!==PROJECT||claim.iss!=='https://securetoken.google.com/'+PROJECT||claim.firebase?.sign_in_provider!=='google.com')return null;
  const r=await lookup('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+API_KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken}),signal:AbortSignal.timeout(8000)});
  if(!r.ok)return null;
  const a=(await r.json()).users?.[0];
  return a?.localId&&a.localId===claim.sub&&allowed.has(a.localId)&&a.disabled!==true&&a.email&&a.emailVerified===true ? {uid:a.localId} : null;
 }catch{return null;}
}
export async function applicantIdentity(req,lookup=fetch){
 const header=req.headers.authorization||'';
 if(typeof header!=='string'||!header.startsWith('Bearer ')||header.length>5000)return false;
 const idToken=header.slice(7);
 try{
  const claim=JSON.parse(Buffer.from(idToken.split('.')[1]||'','base64url').toString('utf8'));
  if(claim.aud!==PROJECT||claim.iss!=='https://securetoken.google.com/'+PROJECT||claim.firebase?.sign_in_provider!=='google.com')return null;
  const r=await lookup('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+API_KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken}),signal:AbortSignal.timeout(8000)});
  const a=r.ok?(await r.json()).users?.[0]:null;
  return a?.localId&&a.localId===claim.sub&&a.disabled!==true&&a.emailVerified===true&&a.email ? {uid:a.localId,email:a.email.toLowerCase()} : null;
 }catch{return false;}
}
export function clean(v,max,optional=false){
 if(typeof v!=='string')return optional?'':null;
 v=v.normalize('NFC').trim().replace(/\s+/g,' ');
 return ((v.length===0&&optional)||(v.length>=2&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v)))?v:null;
}
export function validateApplication(data){
 const kind=data.kind,name=clean(data.name,120),organisation=clean(data.organisation??'',120,true),country=clean(data.country,80),email=clean(data.email,160)?.toLowerCase(),phone=clean(data.phone,40);
 if(!['individual','organisation'].includes(kind)||!name||!country||organisation===null||
 (kind==='organisation'&&!organisation)||(kind==='individual'&&organisation)||
 !email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
 !phone||!/^\+?[\d ()-]{7,40}$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>16||data.consent!==true)
 return null;
 return {kind,name,organisation,country,email,phone};
}
export function applicationId(email,key){
 const h=createHmac('sha256',key).update('agent-request:'+email).digest('hex').slice(0,32);
 // Opaque, deterministic per normalised email, so retries/duplicate submissions don't create new applications.
 return 'req-'+h.slice(0,8)+'-'+h.slice(8,12)+'-5'+h.slice(13,16)+'-8'+h.slice(17,20)+'-'+h.slice(20);
}
export const validId=id=>typeof id==='string'&&/^req-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id);
function grants(r,k){return r?.[k]!==undefined&&r[k]!==false&&r[k]!=='false';}
export function rulesArePrivate(rules){
 const r=rules?.rules;
 // Firebase root grants cascade and cannot be revoked at a child.
 if(!r||typeof r!=='object'||grants(r,'.read')||grants(r,'.write')||Object.keys(r).some(k=>k.startsWith('$')))return false;
 const p=r[PRIVATE];
 if(!p||String(p['.read'])!=='false'||String(p['.write'])!=='false')return false;
 // Exact protected subtree: no wildcard or deeper permissive read/write grants.
 const closed=o=>o&&typeof o==='object'&&Object.entries(o).every(([k,v])=>k.startsWith('.')?(k!=='.read'&&k!=='.write'||String(v)==='false'):!k.startsWith('$')&&closed(v));
 return closed(p);
}
async function accessToken(){
 if(cached&&Date.now()<cached.expires)return cached.token;
 const raw=process.env.NEXTGENZ_AGENT_PRIVATE_SERVICE_ACCOUNT;
 if(process.env.NEXTGENZ_AGENT_PRIVATE_STORE_ENABLED!=='true'||!raw)throw new Error('Private storage not configured.');
 const account=JSON.parse(raw);
 if(account.project_id!==PROJECT||typeof account.client_email!=='string'||typeof account.private_key!=='string')throw new Error('Incorrect Firebase service account configuration.');
 const now=Math.floor(Date.now()/1000);
 const header=b64({alg:'RS256',typ:'JWT'});
 const body=b64({iss:account.client_email,scope:'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email',aud:tokenURL,iat:now,exp:now+3600});
 const sig=createSign('RSA-SHA256').update(header+'.'+body).sign(account.private_key).toString('base64url');
 const response=await fetch(tokenURL,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:header+'.'+body+'.'+sig}),signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw new Error('Private storage authorization unavailable.');
 const token=await response.json();
 if(!token.access_token)throw new Error('Private storage authorization unavailable.');
 cached={token:token.access_token,expires:Date.now()+Math.max(0,(token.expires_in-60))*1000};
 return cached.token;
}
export async function newPrivateStore(){
 const key=process.env.NEXTGENZ_AGENT_CERTIFICATE_SIGNING_KEY;
 if(typeof key!=='string'||Buffer.byteLength(key)<32)throw new Error('Private store ID key not configured.');
 const bearer=await accessToken();
 const headers={Authorization:'Bearer '+bearer,'Content-Type':'application/json'};
 const read=async(path,{query,etag}={})=>{
  const u=new URL(BASE+path);for(const [k,v] of Object.entries(query||{}))u.searchParams.set(k,v);
  const r=await fetch(u.toString(),{headers:{...headers,...(etag?{'X-Firebase-ETag':'true'}:{})},signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw new Error('Protected store read unavailable.');
  return {data:await r.json(),etag:r.headers.get('etag')};
 };
 // Recheck deployed rule safety before every operation. Wrong/open rules => no registration, no PII writes.
 const ruleResult=await read('/.settings/rules.json');if(!rulesArePrivate(ruleResult.data))throw new Error('Private recruitment database rules have not passed the safety gate.');
 const record=id=>'/'+PRIVATE+'/records/'+encodeURIComponent(id)+'.json';
 const ledgerPath='/'+PRIVATE+'/commissionLedger.json';
 const get=async id=>{if(!validId(id))return {data:null,etag:null};return read(record(id),{etag:true});};
 return {
  idFor:email=>applicationId(email,key),
  get,
  // One global protected CAS ledger atomically prevents duplicate student/event references across recruiters.
  async commissionRead(){return read(ledgerPath,{etag:true});},
  async commissionWrite(data,etag){
   if(!etag||typeof data!=='object'||data?.schemaVersion!==1)throw new Error('Conditional commission update unavailable.');
   const r=await fetch(BASE+ledgerPath,{method:'PUT',headers:{...headers,'If-Match':etag},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
   if(r.status===412)return false;if(!r.ok)throw new Error('Protected commission update failed.');return true;
  },
  async create(id,data){
   if(!validId(id))throw new Error('Invalid ID.');
   const check=await get(id);if(check.data!==null)return false;if(!check.etag)throw new Error('Conditional creation unavailable.');
   const r=await fetch(BASE+record(id),{method:'PUT',headers:{...headers,'If-Match':check.etag},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
   if(r.status===412)return false;if(!r.ok)throw new Error('Private registration write failed.');return true;
  },
  async update(id,etag,data){
   if(!validId(id)||!etag)throw new Error('Conditional update unavailable.');
   const r=await fetch(BASE+record(id),{method:'PUT',headers:{...headers,'If-Match':etag},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
   if(r.status===412)return false;if(!r.ok)throw new Error('Protected store update failed.');return true;
  },
  async list(){
   const r=await read('/'+PRIVATE+'/records.json',{query:{orderBy:JSON.stringify('submittedAt'),limitToLast:'100'}});
   return Object.values(r.data||{}).filter(r=>validId(r?.id)).sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)));
  },
  async byCertificate(ref){
   const r=await read('/'+PRIVATE+'/records.json',{query:{orderBy:JSON.stringify('certificate/reference'),equalTo:JSON.stringify(ref),limitToFirst:'2'}});
   const matches=Object.values(r.data||{}).filter(x=>x?.certificate?.reference===ref);
   return matches.length===1?matches[0]:null;
  }
 };
}
