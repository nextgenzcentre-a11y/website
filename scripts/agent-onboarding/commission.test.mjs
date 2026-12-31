import assert from 'node:assert/strict';
import {test} from 'node:test';
import {DEFAULT_POLICY,createLedger,applyCommissionEvent,agentStatement,contractYear,activeRecruiter} from '../../server/agent-commission-engine.mjs';
import {createHandler} from '../../api/agent-commissions.js';
import {applicationId} from '../../server/agent-private-store.mjs';
const KEY='synthetic-commission-only-32-byte-test-key';
const id=applicationId('agent@example.invalid',KEY),otherId=applicationId('other@example.invalid',KEY);
const signed=(id,email='agent@example.invalid')=>({id,type:'agent',status:'approved',email,applicantUid:email==='agent@example.invalid'?'synthetic-agent':'other',name:'Synthetic Recruiter',certificate:{effective:'2026-12-30',expires:'2029-12-29',signedDate:'2026-12-29',agreementReference:'SYNTHETIC-CONTRACT',revoked:false,commissionPolicy:DEFAULT_POLICY}});
const agent=signed(id), other=signed(otherId,'other@example.invalid');
const today='2027-12-30';
const at=(l,action,p,a=agent,t=today)=>applyCommissionEvent(l,a,{action,...p},{today:t,adminUid:'synthetic-admin'});
const receipt=(n,date='2027-01-01',netCents=100000)=>({studentRef:'STUDENT-'+String(n).padStart(3,'0'),eventRef:'RECEIPT-'+String(n).padStart(3,'0'),receivedDate:date,netCents,verified:true});
test('owner-approved marginal policy and exact year boundaries including leap anniversary',()=>{
 assert.equal(DEFAULT_POLICY.tier1RateBps,4000);assert.equal(DEFAULT_POLICY.tier2RateBps,6000);assert.equal(DEFAULT_POLICY.threshold,10);assert.equal(DEFAULT_POLICY.currency,'MYR');
 assert.equal(contractYear('2026-12-30','2027-12-29'),'2026-12-30');assert.equal(contractYear('2026-12-30','2027-12-30'),'2027-12-30');
 assert.equal(contractYear('2024-02-29','2025-02-28'),'2025-02-28');assert.equal(contractYear('2024-02-29','2025-02-27'),'2024-02-29');
 assert.equal(contractYear('2026-12-30','2026-12-29'),null);
});
test('zero, one, ten, eleven, twelve enrolled students calculate marginal rates, not retroactive',()=>{
 let l=createLedger();assert.deepEqual(agentStatement(l,agent).totals,{netCents:0,earnedCents:0,paidCents:0,balanceCents:0,qualifiedCount:0});
 for(let n=1;n<=12;n++){
  const r=at(l,'record-receipt',receipt(n));l=r.ledger;
  assert.equal(r.entry.ordinal,n);assert.equal(r.entry.rateBps,n<=10?4000:6000);
  assert.equal(r.entry.earnedCents,n<=10?40000:60000);
  if([1,10,11,12].includes(n))assert.equal(agentStatement(l,agent).totals.earnedCents,Math.min(n,10)*40000+Math.max(0,n-10)*60000);
 }
 assert.equal(agentStatement(l,agent).entries[0].earnedCents,40000);
 const r=at(l,'record-receipt',receipt(13,'2027-12-30'));assert.equal(r.entry.rateBps,4000);assert.equal(r.entry.ordinal,1);
});
test('rounding in integer MYR cents, verified receipts only, date limits and no backdated re-tiering',()=>{
 let l=createLedger();const r=at(l,'record-receipt',receipt(1,'2027-01-03',101));l=r.ledger;
 assert.equal(r.entry.earnedCents,40); // half-up deterministic
 for(const change of [{netCents:10.5},{netCents:0},{netCents:-1},{verified:false},{receivedDate:'2026-12-29'},{receivedDate:'2028-01-01'},{receivedDate:'2027-01-01'},{studentRef:'INVALID.REFERENCE'},{eventRef:'a/b'}])assert.throws(()=>at(l,'record-receipt',{...receipt(2,'2027-01-04'),...change}));
});
test('duplicates are idempotent, cross-agent student or receipt collisions fail',()=>{
 const inp=receipt(1);const r=at(createLedger(),'record-receipt',inp),l=r.ledger;
 const repeat=at(l,'record-receipt',inp);assert.equal(repeat.duplicate,true);assert.strictEqual(repeat.ledger,l);
 assert.throws(()=>at(l,'record-receipt',{...inp,netCents:50000}));
 assert.throws(()=>at(l,'record-receipt',{...inp,eventRef:'RECEIPT-OTHER'},other));
 assert.throws(()=>at(l,'record-receipt',{...receipt(2),eventRef:inp.eventRef},other));
});
test('refund and cancellation retain awarded rates, future count excludes fully reversed, overpayment reconciles',()=>{
 let l=createLedger();for(let n=1;n<=11;n++)l=at(l,'record-receipt',receipt(n)).ledger;
 const pay=at(l,'record-payment',{studentRef:'STUDENT-001',eventRef:'PAYMENT-001',eventDate:'2027-01-03',amountCents:40000,verified:true});l=pay.ledger;assert.equal(pay.entry.balanceCents,0);
 const adj=at(l,'adjust',{studentRef:'STUDENT-001',eventRef:'REFUND-001',eventDate:'2027-01-04',deltaCents:-100000,reason:'Provider fully reversed',verified:true});l=adj.ledger;
 assert.equal(adj.entry.rateBps,4000);assert.equal(adj.entry.balanceCents,-40000);assert.equal(agentStatement(l,agent).totals.qualifiedCount,10);
 assert.equal(agentStatement(l,agent).entries.find(e=>e.studentRef==='STUDENT-011').rateBps,6000);
 const r=at(l,'record-receipt',receipt(12,'2027-01-05'));assert.equal(r.entry.ordinal,12);assert.equal(r.entry.qualifiedCountAtAward,11);assert.equal(r.entry.rateBps,6000);
 const adj2=at(r.ledger,'adjust',{studentRef:'STUDENT-002',eventRef:'REFUND-002',eventDate:'2027-01-05',deltaCents:-100000,reason:'Provider fully reversed',verified:true});
 const adj3=at(adj2.ledger,'adjust',{studentRef:'STUDENT-003',eventRef:'REFUND-003',eventDate:'2027-01-05',deltaCents:-100000,reason:'Provider fully reversed',verified:true});
 const r2=at(adj3.ledger,'record-receipt',receipt(13,'2027-01-06'));assert.equal(r2.entry.ordinal,13);assert.equal(r2.entry.qualifiedCountAtAward,10);assert.equal(r2.entry.rateBps,4000);
 assert.throws(()=>at(r2.ledger,'record-payment',{studentRef:'STUDENT-001',eventRef:'PAYMENT-002',eventDate:'2027-01-07',amountCents:1,verified:true}));
 assert.throws(()=>at(r2.ledger,'adjust',{studentRef:'STUDENT-002',eventRef:'REFUND-004',eventDate:'2027-01-07',deltaCents:-1,reason:'Invalid negative',verified:true}));
});
test('pending, expired, revoked and missing signed policy cannot gain new commission or portal access',()=>{
 for(const a of [{...agent,status:'pending'},{...agent,certificate:{...agent.certificate,revoked:true}},{...agent,certificate:{...agent.certificate,expires:'2027-01-01'}},{...agent,certificate:{...agent.certificate,commissionPolicy:null}},{...agent,certificate:{...agent.certificate,agreementReference:null}}]){
  assert.equal(activeRecruiter(a,today),false);assert.throws(()=>at(createLedger(),'record-receipt',receipt(1),a));
 }
 assert.equal(activeRecruiter(agent,today),true);
});
test('API verifies admin and own agent identity, forbids IDOR, supports manual ledger only and CAS conflict',async()=>{
 let ledger=createLedger(),etag='1',denyWrite=false;
 const records=new Map([[id,agent],[otherId,other]]);
 const store={idFor:e=>applicationId(e,KEY),get:async a=>({data:records.get(a)||null,etag:'1'}),commissionRead:async()=>({data:structuredClone(ledger),etag}),commissionWrite:async(v,t)=>{if(denyWrite||t!==etag)return false;ledger=structuredClone(v);etag=String(+etag+1);return true;}};
 const handler=createHandler({today,store:async()=>store,adminIdentity:async r=>r.headers.authorization==='Bearer admin'?{uid:'synthetic-admin'}:null,applicantIdentity:async r=>r.headers.authorization==='Bearer agent'?{uid:'synthetic-agent',email:agent.email}:r.headers.authorization==='Bearer other'?{uid:'other',email:other.email}:r.headers.authorization==='Bearer recycled'?{uid:'someone-else',email:agent.email}:null});
 async function call(body,token=''){let out={};await handler({method:'POST',headers:{authorization:'Bearer '+token},body},{setHeader(){},status(n){out.status=n;return this;},json(data){out.data=data;return this;}});return out;}
 assert.equal((await call({action:'mine'},'bad')).status,403);assert.equal((await call({action:'mine'},'recycled')).status,403);
 assert.equal((await call({action:'admin-list',id},'agent')).status,403);
 assert.equal((await call({action:'record-receipt',id,...receipt(1)},'agent')).status,403);
 assert.equal((await call({action:'mine',id:otherId},'agent')).status,200); // ignore client id
 assert.equal((await call({action:'record-receipt',id,...receipt(1)},'admin')).status,200);
 assert.equal((await call({action:'record-receipt',id:otherId,...receipt(2)},'admin')).status,200);
 const view=await call({action:'mine',id:otherId},'agent');assert.equal(view.data.statement.entries.length,1);assert.equal(view.data.statement.entries[0].studentRef,'STUDENT-001');assert(!JSON.stringify(view.data).includes('STUDENT-002'));assert(!JSON.stringify(view.data).includes('synthetic-admin'));
 const adminView=await call({action:'admin-list',id},'admin');assert.equal(adminView.data.statement.entries.length,1);
 denyWrite=true;assert.equal((await call({action:'record-receipt',id,...receipt(3)},'admin')).status,409);denyWrite=false;
 const revoked={...agent,certificate:{...agent.certificate,revoked:true}};records.set(id,revoked);
 assert.equal((await call({action:'mine'},'agent')).status,403);
 assert.equal((await call({action:'record-receipt',id,...receipt(3)},'admin')).status,409);
 const pay=await call({action:'record-payment',id,studentRef:'STUDENT-001',eventRef:'PAY-001',eventDate:'2027-02-01',amountCents:40000,verified:true},'admin');assert.equal(pay.status,200);assert.equal(pay.data.entry.balanceCents,0);
});
