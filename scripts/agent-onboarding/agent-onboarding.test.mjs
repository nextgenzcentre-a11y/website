import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applicationId,adminIdentity,applicantIdentity,rulesArePrivate,validateApplication} from '../../server/agent-private-store.mjs';
import {createHandler as applications} from '../../api/agent-requests.js';
import {createHandler as certificates} from '../../api/agent-certificate.js';
const key='synthetic-test-only-32-byte-signing-secret-12345';
const data={kind:'organisation',name:'Synthetic Omar',organisation:'Synthetic Language Centre',country:'Malaysia',email:'test@example.invalid',phone:'+60 12-000 0000',consent:true};
const id=applicationId(data.email,key);
const map=new Map(), etags=new Map();
const store={
 idFor:email=>applicationId(email,key),create:async(id,row)=>{if(map.has(id))return false;map.set(id,structuredClone(row));etags.set(id,'1');return true;},
 get:async id=>({data:map.has(id)?structuredClone(map.get(id)):null,etag:etags.get(id)}),
 update:async(id,etag,row)=>{if(etags.get(id)!==etag)return false;map.set(id,structuredClone(row));etags.set(id,String(+etag+1));return true;},
 list:async()=>[...map.values()].map(structuredClone),byCertificate:async ref=>[...map.values()].filter(x=>x.certificate?.reference===ref)[0]||null
};
const opts={notifySend:async()=>({ok:true,attempted:true}),store:async()=>store,adminIdentity:async(req)=>req.headers.authorization==='Bearer admin'?{uid:'admin-synthetic'}:null,applicantIdentity:async(req)=>req.headers.authorization==='Bearer applicant'?{uid:'test-applicant',email:data.email}:null};
const request=applications(opts),certificate=certificates({...opts,key,today:'2026-12-29'});
async function call(h,body,token='',method='POST'){
 const result={};const res={setHeader(){},status(n){result.status=n;return this},json(d){result.data=d;return this}};
 await h({method,body,headers:{authorization:'Bearer '+token}},res);return result;
}
test('strict root/descendant rules gate; no anonymous legacy permission may leak into private subtree',()=>{
 const safe={rules:{'.read':false,'.write':false,agentRecruitmentApplications:{'.read':false,'.write':false,records:{'.indexOn':['submittedAt','certificate/reference']}}}};
 assert.equal(rulesArePrivate(safe),true);
 assert.equal(rulesArePrivate({rules:{...safe.rules,'.read':'auth != null'}}),false);
 assert.equal(rulesArePrivate({rules:{...safe.rules,'$any':{'.read':true}}}),false);
 assert.equal(rulesArePrivate({rules:{...safe.rules,agentRecruitmentApplications:{'.read':false,'.write':false,records:{'.read':true}}}}),false);
 assert.equal(rulesArePrivate({rules:{}}),false);
});
test('applicant validation and deterministic opaque reference',()=>{
 assert(validateApplication(data));assert.equal(validateApplication({...data,consent:false}),null);assert.equal(validateApplication({...data,organisation:''}),null);
 assert.equal(validateApplication({...data,email:'bad'}),null);assert.equal(validateApplication({...data,phone:'+60 abc'}),null);
 assert.equal(id,applicationId(data.email,key));assert(!id.includes(data.email));
});
test('reject unverified and cross-project Firebase identity; only allowlisted admin UID accepted',async()=>{
 const encode=claim=>'e30.'+Buffer.from(JSON.stringify(claim)).toString('base64url')+'.test';
 const claims={aud:'nextgenz-centre',iss:'https://securetoken.google.com/nextgenz-centre',sub:'allowlisted',firebase:{sign_in_provider:'google.com'}};
 const req=t=>({headers:{authorization:'Bearer '+t}});
 const lookup=async()=>({ok:true,json:async()=>({users:[{localId:'allowlisted',email:'test@example.invalid',emailVerified:true}]})});
 const allowed=new Set(['allowlisted']);
 assert.equal(await adminIdentity(req(encode({...claims,aud:'nextgenz-portal'})),{allowed,lookup}),null);
 assert.equal(await adminIdentity(req(encode({...claims,firebase:{sign_in_provider:'anonymous'}})),{allowed,lookup}),null);
 assert.equal(await adminIdentity(req(encode(claims)),{allowed:new Set(['other']),lookup}),null);
 assert.deepEqual(await adminIdentity(req(encode(claims)),{allowed,lookup}),{uid:'allowlisted'});
 assert.equal(await applicantIdentity(req(encode(claims)),async()=>({ok:false})),null);
 assert.equal(await applicantIdentity(req(encode({...claims,firebase:{sign_in_provider:'anonymous'}})),lookup),null);
 assert.deepEqual(await applicantIdentity(req(encode(claims)),lookup),{uid:'allowlisted',email:'test@example.invalid'});
});
test('protected onboarding, no IDOR, review/issue/download/verify/revoke',async()=>{
 const issuedBody={action:'issue',applicationId:id,name:'Disregard this forged name',organisation:'Fake organisation',agreementReference:'SYNTHETIC SIGNED CONTRACT',signedDate:'2026-12-28',effective:'2026-12-29',expires:'2027-12-28',confirmed:true,commissionTermsConfirmed:true,policyVersion:'NGC-COMMISSION-2026-12-30-v1'};
 assert.equal((await call(request,{action:'list'},'applicant')).status,403);
 assert.equal((await call(request,{action:'submit',data},'bad')).status,401);
 assert.equal((await call(request,{action:'submit',data:{...data,consent:false}},'applicant')).status,400);
 assert.equal((await call(request,{action:'submit',data:{...data,email:'other@example.invalid'}},'applicant')).status,403);
 const r=await call(request,{action:'submit',data},'applicant');assert.equal(r.status,200);assert.equal(r.data.id,id);assert.equal(r.data.status,'pending');assert(!('email'in r.data));assert.equal(map.get(id).applicantUid,'test-applicant');
 assert.equal((await call(request,{action:'submit',data},'applicant')).status,409);
 assert.equal((await call(certificate,issuedBody,'applicant')).status,403);
 assert.equal((await call(certificate,issuedBody,'admin')).status,404);
 assert.equal((await call(request,{action:'approve',id},'applicant')).status,403);
 assert.equal((await call(request,{action:'approve',id},'admin')).status,200);
 assert.equal((await call(certificate,{...issuedBody,confirmed:false},'admin')).status,400);
 assert.equal((await call(certificate,{...issuedBody,commissionTermsConfirmed:false},'admin')).status,400);
 assert.equal((await call(certificate,{...issuedBody,policyVersion:'old'},'admin')).status,400);
 assert.equal((await call(certificate,{...issuedBody,signedDate:'2027-01-01'},'admin')).status,400);
 const issue=await call(certificate,issuedBody,'admin');assert.equal(issue.status,200);
 const c=issue.data;assert.equal(c.name,data.name);assert.equal(c.organisation,data.organisation);assert.equal(map.get(id).certificate.commissionPolicy.tier1RateBps,4000);assert.equal(map.get(id).certificate.commissionPolicy.tier2RateBps,6000);
 assert.equal((await call(certificate,issuedBody,'admin')).status,409); // one issuance
 const decoded=JSON.parse(Buffer.from(c.code.split('.')[0],'base64url'));assert(!('email'in decoded));assert(!('phone'in decoded));assert(!('agreementReference'in decoded));assert(!('applicationId'in decoded));
 assert.equal((await call(certificate,{action:'download',applicationId:id},'applicant')).status,403);
 assert.equal((await call(certificate,{action:'download',applicationId:id},'admin')).data.code,c.code);
 assert.equal((await call(certificate,{action:'verify',code:c.code+'x'})).status,404);
 assert.equal((await call(certificate,{action:'verify',code:c.code})).data.dateStatus,'active');
 const expiry=certificates({...opts,key,today:'2028-01-01'});assert.equal((await call(expiry,{action:'verify',code:c.code})).data.dateStatus,'expired');
 assert.equal((await call(request,{action:'revoke',id},'applicant')).status,403);
 assert.equal((await call(request,{action:'revoke',id},'admin')).status,200);
 assert.equal((await call(certificate,{action:'verify',code:c.code})).data.dateStatus,'revoked');
 assert.equal((await call(certificate,{action:'download',applicationId:id},'admin')).status,409);
});
test('missing protected database cannot claim submission or issue certificate',async()=>{
 const unavailable=applications({...opts,store:async()=>{throw Error('mock inaccessible');}});
 assert.equal((await call(unavailable,{action:'submit',data},'applicant')).status,503);
 const bad=certificates({...opts,key:'too short'});assert.equal((await call(bad,{action:'verify',code:'a.b'})).status,503);
});
