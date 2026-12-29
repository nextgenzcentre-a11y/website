(()=>{
'use strict';
const $=id=>document.getElementById(id);
const app=firebase.initializeApp({apiKey:'AIzaSyAdDwmCevroa5rKJ-GDDnUpIuXeI4K-2y0',authDomain:'nextgenz-centre.firebaseapp.com',projectId:'nextgenz-centre',appId:'1:697927821602:web:80e867407136e95bea9d7b'},'nextgenzRecruitmentAdmin');
const auth=app.auth(), docs=window.NextGenzAgentDocuments;
let allowed=false,busy=false;
const add=(parent,tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;};
const error=message=>{$('error').textContent=message||'';$('error').hidden=!message;};
const locked=v=>{busy=v;$('signIn').disabled=v;$('refresh').disabled=v;$('signOut').disabled=v;};
const button=(parent,text,fn)=>{const b=add(parent,'button',text,'btn secondary');b.type='button';b.onclick=fn;return b;};
const call=async (path,body)=>{
 const u=auth.currentUser;if(!u||u.isAnonymous||!u.emailVerified)throw Error('Authorised Google sign-in required.');
 const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await u.getIdToken(false)},cache:'no-store',body:JSON.stringify(body)});
 const data=await res.json();if(!res.ok)throw Error(data.message||'Protected action was not confirmed.');return data;
};
const guarded=async(fn)=>{if(busy)return;locked(true);error('');try{await fn();}catch(e){error(e.message);}finally{locked(false);}};
const download=async(kind,r,name)=>docs.download(await docs[kind](r),name);
const action=async(r,a)=>guarded(async()=>{if(!confirm(a==='approve'?'Approve for agreement review only?':a==='revoke'?'Revoke this certificate?':'Reject this request?'))return;await call('agent-requests',{action:a,id:r.id});await reload();});
const field=(f,label,name,type)=>{const wrap=add(f,'label',label,'field');const i=add(wrap,'input');i.type=type;i.name=name;i.required=true;if(type==='text')i.maxLength=120;return i;};
function render(rows){
 $('records').replaceChildren();
 if(!rows.length)add($('records'),'p','No protected recruitment applications.');
 for(const r of rows){
  const card=add($('records'),'article','','card');card.style.marginTop='1rem';
  add(card,'h3',r.name+' · '+r.status.toUpperCase());
  add(card,'p',r.agentRecruitment?.organisation||'Individual recruiter');
  add(card,'p',[r.agentRecruitment?.country,r.email,r.phone].filter(Boolean).join(' · '),'hint');
  const ref=add(card,'p',r.id,'hint');ref.style.overflowWrap='anywhere';
  button(card,'Download application draft',()=>guarded(()=>download('agreement',{...r,...r.agentRecruitment},'NEXTGENZ-draft-'+r.id+'.pdf')));
  if(r.status==='pending'){button(card,'Approve for agreement review',()=>action(r,'approve'));button(card,'Reject',()=>action(r,'reject'));}
  if(r.status==='approved'&&!r.certificate){
   const details=add(card,'details');add(details,'summary','Review signed agreement & issue certificate');const f=add(details,'form');
   add(f,'p','Only issue after verifying the actual executed agreement, recruiter identity and authorised appointment.');
   field(f,'Private signed agreement reference','agreementReference','text');field(f,'Signed date','signedDate','date');field(f,'Effective date','effective','date');field(f,'Expiry date','expires','date');
   const label=add(f,'label','','notice');const cb=add(label,'input');cb.type='checkbox';cb.name='confirmed';cb.required=true;add(label,'span','I am authorised and have verified the executed agreement, identity and dates. I approve this appointment.');
   const b=add(f,'button','Issue verified recruiter certificate','btn');b.type='submit';
   f.onsubmit=e=>{e.preventDefault();guarded(async()=>{const data=Object.fromEntries(new FormData(f));const c=await call('agent-certificate',{action:'issue',applicationId:r.id,...data,confirmed:data.confirmed==='on'});try{await download('certificate',c,'NEXTGENZ-recruiter-'+c.reference+'.pdf');}finally{await reload();}});};
  }
  if(r.certificate){const p=add(card,'p',(r.certificate.revoked?'Revoked':'Issued')+' certificate: '+r.certificate.reference);p.style.overflowWrap='anywhere';if(!r.certificate.revoked){button(card,'Download certificate',()=>guarded(async()=>{const c=await call('agent-certificate',{action:'download',applicationId:r.id});await download('certificate',c,'NEXTGENZ-recruiter-'+c.reference+'.pdf');}));button(card,'Revoke certificate',()=>action(r,'revoke'));}}
 }
}
async function reload(){
 try{const r=await call('agent-requests',{action:'list'});allowed=true;$('signIn').hidden=true;$('refresh').hidden=false;$('signOut').hidden=false;$('status').textContent='Authorised recruitment administrator';render(r.records||[]);}
 catch(e){allowed=false;$('records').replaceChildren();$('signIn').hidden=false;$('refresh').hidden=true;$('signOut').hidden=!auth.currentUser;$('status').textContent='No authorised recruitment access.';throw e;}
}
$('signIn').onclick=()=>guarded(async()=>{const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await auth.signInWithPopup(provider);await reload();});
$('refresh').onclick=()=>guarded(reload);
$('signOut').onclick=()=>guarded(async()=>{await auth.signOut();allowed=false;$('records').replaceChildren();$('signIn').hidden=false;$('refresh').hidden=true;$('signOut').hidden=true;$('status').textContent='Not signed in.';});
})();
