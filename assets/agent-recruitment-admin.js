(()=>{'use strict';
const $=id=>document.getElementById(id);
const app=firebase.apps.find(a=>a.name==='nextgenzRecruitmentAdmin')||firebase.initializeApp({apiKey:'AIzaSyAdDwmCevroa5rKJ-GDDnUpIuXeI4K-2y0',authDomain:'nextgenz-centre.firebaseapp.com',projectId:'nextgenz-centre',appId:'1:697927821602:web:80e867407136e95bea9d7b'},'nextgenzRecruitmentAdmin');
const auth=app.auth(),docs=window.NextGenzAgentDocuments,ui=window.NextGenzRecruitmentLedger;
const POLICY='NGC-COMMISSION-2026-12-30-v1';
let allowed=false,busy=false,currentRows=[];
function friendlyAuthError(e,fallback){
 const code=e?.code||'';
 if(code==='auth/unauthorized-domain')return 'Google sign-in is not authorised on this address. Use the official www.nextgenzcentre.space website when available or an authorised preview. Contact NextGenz if the issue continues.';
 if(code==='auth/operation-not-allowed')return 'Google sign-in is not yet enabled. No protected action was completed. Contact NextGenz for assistance.';
 if(code==='auth/popup-blocked')return 'Your browser blocked Google sign-in. Allow pop-ups for this website and try again.';
 if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return 'Google sign-in was cancelled. Please try again on your verified account.';
 return e?.message||fallback;
}

const {add,today,positiveMoney}=ui;
const error=message=>{$('error').textContent=message||'';$('error').hidden=!message;};
const locked=v=>{busy=v;document.body.classList.toggle('is-busy',v);for(const k of ['signIn','refresh','signOut','recordFilter'])$(k).disabled=v;};
const button=(parent,text,fn,cls='btn secondary small')=>{const b=add(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;};
const call=async(path,body)=>{
 const u=auth.currentUser;if(!u||u.isAnonymous||!u.emailVerified)throw Error('Authorised Google sign-in required.');
 const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await u.getIdToken(false)},cache:'no-store',body:JSON.stringify(body)});
 const data=await res.json().catch(()=>({message:'Protected service returned no confirmation.'}));if(!res.ok)throw Error(data.message||'Protected action was not confirmed.');return data;
};
const guarded=async(fn)=>{if(busy)return;locked(true);error('');try{await fn();}catch(e){error(friendlyAuthError(e,'Protected operation unavailable.'));}finally{locked(false);}};
const download=async(kind,r,name)=>docs.download(await docs[kind](r),name);
const action=async(r,a)=>guarded(async()=>{if(!confirm(a==='approve'?'Approve for agreement review only?':a==='revoke'?'Revoke this certificate and protected recruiter access?':'Reject this request?'))return;await call('agent-requests',{action:a,id:r.id});await reload();});
const field=(f,label,name,type='text',full=false)=>{const wrap=add(f,'label',label,'field'+(full?' full':''));const i=add(wrap,'input');i.type=type;i.name=name;i.required=true;if(type==='text')i.maxLength=120;if(type==='date')i.max=today();return i;};
const checked=(p,name,copy)=>{const l=add(p,'label','','notice check'),cb=add(l,'input');cb.type='checkbox';cb.name=name;cb.required=true;add(l,'span',copy);return cb;};
const isActive=r=>r.status==='approved'&&r.certificate&&!r.certificate.revoked&&r.certificate.effective<=today()&&r.certificate.expires>=today();
function ledgerPanel(parent,r){
 const d=add(parent,'details');add(d,'summary','Commission ledger');const body=add(d,'div','','commission-panel');let loaded=false;
 const state=add(body,'p','Load the protected ledger for this recruiter only.','hint');
 const content=add(body,'div');button(body,'Load / refresh ledger',()=>guarded(load));
 const result=add(body,'p','','statusline');result.setAttribute('role','status');
 async function load(){
  const x=await call('agent-commissions',{action:'admin-list',id:r.id});
  state.textContent=x.active?'Active signed appointment.':'Appointment not active; only existing adjustments or settlements may be recorded.';
  content.replaceChildren();ui.render(content,x.statement,{admin:true});
  if(!x.statement.policy){add(content,'p','No signed commission policy. No ledger event may be recorded.','notice');return;}
  const form=add(content,'form','','form-block');add(form,'h3','Record verified bookkeeping event');
  add(form,'p','This records a verified event only. It does not send funds or confirm a student’s admission.','hint');
  const g=add(form,'div','','fields');const actionWrap=add(g,'label','Event type','field full');const sel=add(actionWrap,'select');sel.name='action';
  for(const [value,label] of [['record-receipt','First cleared provider commission receipt'],['adjust','Verified adjustment / reversal'],['record-payment','Payment already made (manual record)']]){const opt=add(sel,'option',label);opt.value=value;if(value==='record-receipt'&&!x.active)opt.disabled=true;}
  if(!x.active)sel.value='adjust';
  const student=field(g,'Opaque internal student reference','studentRef');student.pattern='[A-Za-z][A-Za-z0-9-]{3,59}';student.placeholder='NGC-STUDENT-012';
  const event=field(g,'Unique audit / receipt reference','eventRef');event.pattern='[A-Za-z][A-Za-z0-9-]{3,59}';event.placeholder='RECEIPT-2027-012';
  const eventDate=field(g,'Verified event date (MYT)','eventDate','date');eventDate.value=today();
  const amount=field(g,'Retained provider commission (MYR)','amount');amount.inputMode='decimal';amount.placeholder='1000.00';amount.maxLength=12;
  const reason=field(g,'Non-personal adjustment reason','reason','text',true);reason.maxLength=160;reason.placeholder='Provider reversal or corrected net amount';
  const label=amount.parentElement.firstChild;
  function reconcile(){
   const a=sel.value;label.textContent=a==='adjust'?'Signed net change (MYR, e.g. -150.00)':a==='record-payment'?'Amount actually paid to recruiter (MYR)':'Net provider commission actually cleared (MYR)';
   reason.parentElement.hidden=a!=='adjust';reason.required=a==='adjust';
   confirmCopy.textContent=a==='record-receipt'?'I verified the unique enrolment, eligible student fee and actual cleared provider commission.':a==='adjust'?'I verified the provider correction/reversal and the retained amount.':'I verified the payment already made. This does not initiate a transfer.';
  }
  const c=checked(form,'verified','');const confirmCopy=c.parentElement.querySelector('span');
  sel.onchange=reconcile;reconcile();
  const submit=add(form,'button','Record verified event','btn');submit.type='submit';
  form.onsubmit=e=>{e.preventDefault();guarded(async()=>{
   const f=Object.fromEntries(new FormData(form));const a=f.action==='adjust';let n=positiveMoney(f.amount,a);
   const payload={action:f.action,id:r.id,studentRef:f.studentRef,eventRef:f.eventRef,verified:f.verified==='on'};
   if(f.action==='record-receipt')Object.assign(payload,{netCents:n,receivedDate:f.eventDate});
   else if(a)Object.assign(payload,{deltaCents:n,eventDate:f.eventDate,reason:f.reason});
   else Object.assign(payload,{amountCents:n,eventDate:f.eventDate});
   if(!confirm('Record this verified bookkeeping event? No money will be moved.'))return;
   result.textContent='Recording verified event…';try{const out=await call('agent-commissions',payload);await load();result.textContent=out.duplicate?'Already recorded. No duplicate event created.':'Verified event recorded. No payment was initiated.';}catch(err){result.textContent='Event not confirmed. Check the message above and reload.';throw err;}
  });};
 }
}
const notificationLabel=state=>state==='accepted'?'Accepted by email service':state==='reconcile'?'Manual reconciliation needed':'Pending / not confirmed';
function notificationsPanel(parent,r){
 const items=r.notifications||[];
 if(!items.length)return;
 const details=add(parent,'details'),pending=items.filter(n=>n.owner!=='accepted'||n.applicant!=='accepted').length;
 add(details,'summary','Email notifications'+(pending?' ('+pending+' require attention)':''));
 const content=add(details,'div','','commission-panel');
 add(content,'p','Accepted means the email service acknowledged the send, not confirmed inbox delivery. No contact details or protected documents are attached.','hint');
 const labels={submitted:'Application received',approved:'Agreement review',rejected:'Application rejected',issued:'Certificate issued',revoked:'Certificate revoked','change-requested':'Correction requested','change-reviewed':'Correction reviewed'};
 for(const n of items){
  const card=add(content,'div','','record');add(card,'strong',labels[n.type]||'Recruitment update');
  add(card,'p','Applicant: '+notificationLabel(n.applicant),'hint');add(card,'p','Management: '+notificationLabel(n.owner),'hint');
  if(n.retryable)button(card,'Retry pending notification',()=>guarded(async()=>{await call('agent-requests',{action:'retry-notifications',id:r.id,eventKey:n.key});await reload();}));
  else if(n.owner==='reconcile'||n.applicant==='reconcile')add(card,'p','Do not resend blindly. Check the email provider and reconcile manually to avoid duplicate delivery.','notice');
 }
}
const correctionLabel=c=>({contact:'Contact information',name:'Name',organisation:'Organisation or representation',record:'Application or statement record',other:'Other correction'})[c]||'Correction';
function changePanel(parent,r){
 const requests=r.changeRequests||[];
 if(!requests.length)return;
 const details=add(parent,'details');add(details,'summary','Correction requests ('+requests.filter(x=>x.status==='pending').length+' pending)');const body=add(details,'div','','commission-panel');
 add(body,'p','Review requests privately. Marking a request reviewed does not edit applicant details, identity, signed agreements or commission records.','notice');
 for(const x of requests){
  const card=add(body,'div','','record');add(card,'strong',correctionLabel(x.category));add(card,'p',x.note,'hint');add(card,'p',x.status==='pending'?'Pending review':'Reviewed','hint');
  if(x.status==='pending')button(card,'Mark correction reviewed',()=>guarded(async()=>{if(!confirm('Mark this correction request reviewed? No private record changes automatically.'))return;await call('agent-requests',{action:'review-change',id:r.id,changeId:x.id});await reload();}));
 }
}
function render(rows){
 $('records').replaceChildren();
 const selection=$('recordFilter').value;
 const filtered=rows.filter(r=>selection==='all'||selection==='active'&&isActive(r)||selection!=='active'&&r.status===selection);
 if(!filtered.length)add($('records'),'p','No matching protected recruitment applications.','hint');
 $('adminStats').replaceChildren();ui.metrics($('adminStats'),[['All applications',rows.length],['Pending review',rows.filter(r=>r.status==='pending').length],['Agreement review',rows.filter(r=>r.status==='approved'&&!r.certificate).length],['Active certificates',rows.filter(isActive).length]]);
 for(const r of filtered){
  const row=add($('records'),'article','','record'),head=add(row,'div','','record-head'),title=add(head,'div','','record-title');
  add(title,'h3',r.name);add(title,'p',r.agentRecruitment?.organisation||'Individual recruiter','hint');add(title,'p',[r.agentRecruitment?.country,r.email,r.phone].filter(Boolean).join(' · '),'hint');
  const ref=add(title,'p',r.id,'hint');ref.style.overflowWrap='anywhere';
  const label=r.certificate?.revoked?'Revoked':isActive(r)?'Active recruiter':r.status==='approved'?'Agreement review':r.status;
  add(head,'span',label,'status '+(isActive(r)?'active':r.certificate?.revoked?'revoked':r.status));
  const actions=add(row,'div','','toolbar');button(actions,'Download application draft',()=>guarded(()=>download('agreement',{...r,...r.agentRecruitment},'NEXTGENZ-draft-'+r.id+'.pdf')));
  if(r.status==='pending'){button(actions,'Approve for agreement review',()=>action(r,'approve'),'btn small');button(actions,'Reject',()=>action(r,'reject'),'btn danger small');}
  if(r.status==='approved'&&!r.certificate){
   const d=add(row,'details');add(d,'summary','Review signed agreement & issue certificate');const f=add(d,'form');
   add(f,'p','Only issue after verifying the actual executed agreement, recruiter identity, validity dates and signed commission policy.','notice');
   const fields=add(f,'div','','fields');field(fields,'Private signed agreement reference','agreementReference','text',true);
   // Expiry may be in the future; only signed date/effective must be on or before today as the server enforces.
   field(fields,'Signed date','signedDate','date');field(fields,'Effective date','effective','date');const exp=field(fields,'Expiry date','expires','date');exp.removeAttribute('max');
   checked(f,'confirmed','I am authorised and have verified the executed agreement, verified applicant identity and appointment validity dates.');
   checked(f,'commissionTermsConfirmed','The actual signed agreement incorporates the 40% on qualifying enrolments 1–10, 60% from enrolment 11 onward, net receipts, contract-year and reversal terms in policy '+POLICY+'.');
   const b=add(f,'button','Issue verified recruiter certificate','btn');b.type='submit';
   f.onsubmit=e=>{e.preventDefault();guarded(async()=>{const data=Object.fromEntries(new FormData(f));const c=await call('agent-certificate',{action:'issue',applicationId:r.id,agreementReference:data.agreementReference,signedDate:data.signedDate,effective:data.effective,expires:data.expires,confirmed:data.confirmed==='on',commissionTermsConfirmed:data.commissionTermsConfirmed==='on',policyVersion:POLICY});try{await download('certificate',c,'NEXTGENZ-recruiter-'+c.reference+'.pdf');}finally{await reload();}});};
  }
  changePanel(row,r);notificationsPanel(row,r);
  if(r.certificate){
   const p=add(row,'p',(r.certificate.revoked?'Revoked':'Issued')+' certificate: '+r.certificate.reference,'hint');p.style.overflowWrap='anywhere';
   if(!r.certificate.revoked){button(actions,'Download certificate',()=>guarded(async()=>{const c=await call('agent-certificate',{action:'download',applicationId:r.id});await download('certificate',c,'NEXTGENZ-recruiter-'+c.reference+'.pdf');}));button(actions,'Revoke certificate',()=>action(r,'revoke'),'btn danger small');}
   ledgerPanel(row,r);
  }
 }
}
async function reload(){
 try{const r=await call('agent-requests',{action:'list'});allowed=true;currentRows=r.records||[];$('signIn').hidden=true;$('refresh').hidden=false;$('signOut').hidden=false;$('managementTools').hidden=false;$('status').textContent='Authorised recruitment administrator';render(currentRows);}
 catch(e){allowed=false;currentRows=[];$('records').replaceChildren();$('managementTools').hidden=true;$('signIn').hidden=false;$('refresh').hidden=true;$('signOut').hidden=!auth.currentUser;$('status').textContent='No authorised recruitment access.';throw e;}
}
$('recordFilter').onchange=()=>{if(allowed&&!busy)render(currentRows);};
$('signIn').onclick=()=>guarded(async()=>{await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await auth.signInWithPopup(provider);await reload();});
$('refresh').onclick=()=>guarded(reload);
$('signOut').onclick=()=>guarded(async()=>{await auth.signOut();allowed=false;currentRows=[];$('records').replaceChildren();$('managementTools').hidden=true;$('signIn').hidden=false;$('refresh').hidden=true;$('signOut').hidden=true;$('status').textContent='Not signed in.';});
auth.onAuthStateChanged(user=>{if(user&&!busy&&!allowed)guarded(reload);});
})();
