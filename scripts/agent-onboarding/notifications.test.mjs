import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applicationId} from '../../server/agent-private-store.mjs';
import {notificationMail,notificationSummary,sendRecruitmentEmail,dispatchNotifications,queueNotification} from '../../server/agent-notifications.mjs';
import {createHandler as requests} from '../../api/agent-requests.js';
import {createHandler as certificates} from '../../api/agent-certificate.js';
const key='synthetic-test-only-key-not-real-notifications';
const data={kind:'individual',name:'SYNTHETIC only',organisation:'',country:'Malaysia',email:'fake@example.invalid',phone:'+60 12 000 0000',consent:true};
const id=applicationId(data.email,key);
const base={id,type:'agent',status:'pending',applicantUid:'u1',...data,agentRecruitment:{kind:'individual',organisation:'',country:'Malaysia'}};
function fixture(opts={}){
 const map=new Map(),version=new Map(),mails=[];
 const store={idFor:s=>applicationId(s,key),async create(k,r){if(map.has(k))return false;map.set(k,structuredClone(r));version.set(k,1);return true;},async get(k){return {data:structuredClone(map.get(k)??null),etag:version.get(k)};},async update(k,etag,r){if(version.get(k)!==etag)return false;version.set(k,etag+1);map.set(k,structuredClone(r));return true;},async list(){return [...map.values()].map(structuredClone);},async byCertificate(ref){return [...map.values()].find(x=>x.certificate?.reference===ref);}};
 let current=Date.parse('2026-12-30T00:00:00Z'), mode='accepted';
 const mock=async mail=>{mails.push(structuredClone(mail));return mode==='accepted'?{ok:true,attempted:true}:mode==='unconfigured'?{ok:false,attempted:false}:{ok:false,attempted:true};};
 const cf={store:async()=>store,adminIdentity:async r=>r.headers.authorization==='Bearer admin'?{uid:'admin'}:null,applicantIdentity:async r=>r.headers.authorization==='Bearer applicant'?{uid:'u1',email:data.email}:r.headers.authorization==='Bearer other'?{uid:'u2',email:'other@example.invalid'}:r.headers.authorization==='Bearer forgeduid'?{uid:'not-u1',email:data.email}:null,notifySend:opts.notifySend||mock,notifyNow:()=>current,key,today:'2026-12-30'};
 return {store,map,mails,req:requests(cf),cert:certificates(cf),advance:n=>current+=n,mode:v=>mode=v,getNow:()=>current};
}
async function call(h,body,token=''){
 const out={};await h({method:'POST',body,headers:{authorization:'Bearer '+token}},{setHeader(){},status(n){out.status=n;return this;},json(data){out.data=data;return this;}});return out;
}
test('state-derived recipients, no sensitive details, two distinct deduplication keys; real API never invoked',async()=>{
 const f=fixture();
 const rejected=await call(f.req,{action:'submit',data:{...data,email:'other@example.invalid'}},'applicant');assert.equal(rejected.status,403);assert.equal(f.mails.length,0);
 const result=await call(f.req,{action:'submit',data,to:'attacker@example.invalid',from:'spoof',body:'malicious text'},'applicant');assert.equal(result.status,200);assert.equal(result.data.notification.applicant,'accepted');assert.equal(f.mails.length,2);
 assert.deepEqual(f.mails.map(x=>x.payload.to[0]),[data.email,'nextgenzcentre@gmail.com']);
 assert.notEqual(f.mails[0].idempotencyKey,f.mails[1].idempotencyKey);
 for(const m of f.mails){assert(!m.payload.text.includes(data.name));assert(!m.payload.text.includes(data.phone));assert(!m.payload.text.includes('malicious'));assert(!JSON.stringify(m).includes('attacker@example.invalid'));assert(m.payload.from.includes('admission@nextgenzcentre.space'));}
 assert.equal((await call(f.req,{action:'submit',data},'applicant')).status,409);
 assert.equal((await call(f.req,{action:'retry-notifications',id,eventKey:'submitted'},'applicant')).status,403);
 assert.equal((await call(f.req,{action:'retry-notifications',id,eventKey:'submitted'},'admin')).status,409);
 assert.equal(f.mails.length,2);
});
test('mail failure does not undo saved application; bounded provider-safe retry and duplicate suppression',async()=>{
 const f=fixture();f.mode('failed');
 const r=await call(f.req,{action:'submit',data},'applicant');assert.equal(r.status,200);assert.equal(r.data.notification.applicant,'pending');assert.equal(f.map.get(id).status,'pending');
 assert.equal((await call(f.req,{action:'retry-notifications',id,eventKey:'submitted'},'admin')).status,409);
 f.advance(61_000);f.mode('accepted');
 const x=await call(f.req,{action:'retry-notifications',id,eventKey:'submitted'},'admin');assert.equal(x.status,200);assert.equal(x.data.notification.applicant,'accepted');assert.equal(f.mails.length,4);assert.equal(f.mails[0].idempotencyKey,f.mails[2].idempotencyKey);assert.deepEqual(f.mails[0].payload,f.mails[2].payload);
 assert.equal((await call(f.req,{action:'retry-notifications',id,eventKey:'submitted'},'admin')).status,409);
});
test('missing configuration remains pending, no unconfigured attempt counts; ambiguous failures cannot retry after retention',async()=>{
 const f=fixture();f.mode('unconfigured');await call(f.req,{action:'submit',data},'applicant');assert.equal(f.map.get(id).notifications.submitted.applicant.attempts,0);
 f.mode('failed');await call(f.req,{action:'retry-notifications',id,eventKey:'submitted'},'admin');assert.equal(f.map.get(id).notifications.submitted.applicant.attempts,1);
 f.advance(20*3600000+1);
 assert.equal((await call(f.req,{action:'retry-notifications',id,eventKey:'submitted'},'admin')).status,409);
 assert.equal(notificationSummary(f.map.get(id),{now:f.getNow()})[0].applicant,'reconcile');
});
test('certificate lifecycle sends only after authorised committed state; notifications exclude signed codes and private references',async()=>{
 const f=fixture();await call(f.req,{action:'submit',data},'applicant');
 assert.equal((await call(f.req,{action:'approve',id},'applicant')).status,403);assert.equal(f.mails.length,2);
 await call(f.req,{action:'approve',id},'admin');assert.equal(f.mails.length,4);
 const issue={action:'issue',applicationId:id,agreementReference:'PRIVATE CONTRACT REF',signedDate:'2026-12-29',effective:'2026-12-30',expires:'2027-12-29',confirmed:true,commissionTermsConfirmed:true,policyVersion:'NGC-COMMISSION-2026-12-30-v1'};
 assert.equal((await call(f.cert,{...issue,confirmed:false},'admin')).status,400);assert.equal(f.mails.length,4);
 const issued=await call(f.cert,issue,'admin');assert.equal(issued.status,200);assert.equal(issued.data.notification.applicant,'accepted');assert.equal(f.mails.length,6);
 for(const m of f.mails){assert(!JSON.stringify(m).includes(issue.agreementReference));assert(!JSON.stringify(m).includes(issued.data.code));}
 assert.equal((await call(f.cert,issue,'admin')).status,409);assert.equal((await call(f.cert,{action:'download',applicationId:id},'admin')).status,200);assert.equal(f.mails.length,6);
 await call(f.req,{action:'revoke',id},'admin');assert.equal(f.mails.length,8);
});
test('authenticated correction requires exact existing UID and email, no direct mutation or unauthorized recipient',async()=>{
 const f=fixture();await call(f.req,{action:'submit',data},'applicant');
 assert.equal((await call(f.req,{action:'request-status'},'other')).status,404);assert.equal((await call(f.req,{action:'request-status'},'forgeduid')).status,404);
 const change={action:'request-change',category:'contact',note:'PRIVATE SYNTHETIC correction details',email:'attacker@example.invalid',id:'spoofed'};
 assert.equal((await call(f.req,change,'other')).status,404);
 const n=await call(f.req,change,'applicant');assert.equal(n.status,200);assert.equal(n.data.change.status,'pending');assert.equal(n.data.notification.applicant,'accepted');
 assert.equal(f.map.get(id).email,data.email);assert.equal(f.map.get(id).status,'pending');assert.equal(f.mails.length,4);assert(f.mails.every(x=>!x.payload.text.includes(change.note)));
 assert.equal((await call(f.req,change,'applicant')).status,409);
 const own=await call(f.req,{action:'request-status'},'applicant');assert.equal(own.data.changeRequests.length,1);assert.equal(own.data.changeRequests[0].note,change.note);
 assert.equal((await call(f.req,{action:'review-change',id,changeId:n.data.change.id},'applicant')).status,403);
 const reviewed=await call(f.req,{action:'review-change',id,changeId:n.data.change.id},'admin');assert.equal(reviewed.status,200);assert.equal(f.map.get(id).changeRequests[n.data.change.id].status,'reviewed');assert.equal(f.mails.length,6);
 assert.equal((await call(f.req,{action:'review-change',id,changeId:n.data.change.id},'admin')).status,409);assert.equal(f.mails.length,6);
});
test('provider function requires verified response ID, fixed idempotency and failed/ambiguous response stays pending',async()=>{
 const mail=notificationMail(queueNotification(base,'submitted'),'submitted','applicant');
 let called=0;const impl=async(url,opt)=>{called++;assert.equal(url,'https://api.resend.com/emails');assert.equal(opt.headers['Idempotency-Key'],mail.idempotencyKey);assert.equal(JSON.parse(opt.body).to[0],data.email);return {ok:true,json:async()=>({id:'mock-provider-id'})};};
 assert.deepEqual(await sendRecruitmentEmail(mail,{fetchImpl:impl,apiKey:''}),{ok:false,attempted:false});assert.equal(called,0);
 assert.deepEqual(await sendRecruitmentEmail(mail,{fetchImpl:impl,apiKey:'fake-key'}),{ok:true,attempted:true});assert.equal(called,1);
 assert.deepEqual(await sendRecruitmentEmail(mail,{fetchImpl:async()=>({ok:true,json:async()=>({})}),apiKey:'fake-key'}),{ok:false,attempted:true});
 assert.deepEqual(await sendRecruitmentEmail(mail,{fetchImpl:async()=>{throw Error('timeout')},apiKey:'fake-key'}),{ok:false,attempted:true});
});
test('concurrent claims cannot send duplicate, failed claims and uncommitted event send nothing',async()=>{
 const f=fixture();const row=queueNotification(base,'submitted');await f.store.create(id,row);let sends=[];
 const send=async m=>{sends.push(m.idempotencyKey);await new Promise(r=>setTimeout(r,5));return {ok:true,attempted:true};};
 await Promise.all([dispatchNotifications(f.store,id,'submitted',{send}),dispatchNotifications(f.store,id,'submitted',{send})]);
 assert.equal(sends.length,2);assert.equal(new Set(sends).size,2);
 await dispatchNotifications(f.store,id,'approved',{send});assert.equal(sends.length,2);
});
