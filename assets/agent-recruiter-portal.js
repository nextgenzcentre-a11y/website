(()=>{'use strict';
 const $=id=>document.getElementById(id),ui=window.NextGenzRecruitmentLedger,docs=window.NextGenzAgentDocuments;
 const app=firebase.apps.find(a=>a.name==='nextgenzRecruiterPortal')||firebase.initializeApp({apiKey:'AIzaSyAdDwmCevroa5rKJ-GDDnUpIuXeI4K-2y0',authDomain:'nextgenz-centre.firebaseapp.com',projectId:'nextgenz-centre',appId:'1:697927821602:web:80e867407136e95bea9d7b'},'nextgenzRecruiterPortal'),auth=app.auth();
 let busy=false,allowed=false,current=null;
function friendlyAuthError(e,fallback){
 const code=e?.code||'';
 if(code==='auth/unauthorized-domain')return 'Google sign-in is not authorised on this address. Use the official www.nextgenzcentre.space website when available or an authorised preview. Contact NextGenz if the issue continues.';
 if(code==='auth/operation-not-allowed')return 'Google sign-in is not yet enabled. No protected action was completed. Contact NextGenz for assistance.';
 if(code==='auth/popup-blocked')return 'Your browser blocked Google sign-in. Allow pop-ups for this website and try again.';
 if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return 'Google sign-in was cancelled. Please try again on your verified account.';
 return e?.message||fallback;
}

 const {add}=ui;
 const error=e=>{$('agentError').textContent=e||'';$('agentError').hidden=!e;};
 const lock=v=>{busy=v;document.body.classList.toggle('is-busy',v);['agentSignIn','agentRefresh','agentSignOut'].forEach(id=>$(id).disabled=v);};
 const guard=async(fn)=>{if(busy)return;lock(true);error('');try{await fn();}catch(e){error(friendlyAuthError(e,'Protected statement unavailable.'));}finally{lock(false);}};
 const hide=()=>{current=null;allowed=false;$('agentWorkspace').replaceChildren();$('agentWorkspace').hidden=true;$('agentRefresh').hidden=true;$('agentSignIn').hidden=false;$('agentSignOut').hidden=!auth.currentUser;};
 const portalCall=async(service,body)=>{
  const user=auth.currentUser;if(!user||user.isAnonymous||!user.emailVerified)throw Error('Use your verified registration Google account.');
  const res=await fetch('/api/'+service,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await user.getIdToken(false)},body:JSON.stringify(body)});
  const data=await res.json().catch(()=>({message:'Protected recruitment service unavailable.'}));
  if(!res.ok)throw Error(data.message||'Protected recruitment service unavailable.');return data;
 };
 const correctionLabels={contact:'Contact information',name:'Name',organisation:'Organisation or representation',record:'Application or statement record',other:'Other correction'};
 function corrections(w,application,feedback=''){
  const d=add(w,'details','','record');const summary=add(d,'summary','Request a correction');summary.style.cursor='pointer';
  if(feedback)d.open=true;
  const body=add(d,'div','','commission-panel');add(body,'p','Request management review of your own recruitment records. No identity, certificate, agreement or commission information changes automatically. Do not enter passwords, passport or ID numbers, bank details, or attach private documents.','notice');
  const list=application.changeRequests||[];
  for(const r of list){const card=add(body,'div','','record');add(card,'strong',correctionLabels[r.category]||'Correction');add(card,'p',r.note,'hint');add(card,'p',(r.status==='reviewed'?'Reviewed':'Pending management review')+' · '+String(r.createdAt||'').slice(0,10),'hint');}
  if(feedback){let p=add(body,'p',feedback,'statusline');p.setAttribute('role','status');}
  if(list.some(x=>x.status==='pending')){add(body,'p','A correction request is already awaiting review.','hint');return;}
  if(list.length>=10){add(body,'p','Contact NEXTGENZ CENTRE directly about further corrections.','hint');return;}
  const form=add(body,'form','','form-block'),fields=add(form,'div','','fields');
  const categoryLabel=add(fields,'label','Correction category','field full'),select=add(categoryLabel,'select');select.name='category';select.required=true;
  for(const [value,label] of Object.entries(correctionLabels)){const opt=add(select,'option',label);opt.value=value;}
  const noteLabel=add(fields,'label','Short reason for correction','field full'),note=add(noteLabel,'textarea');note.name='note';note.rows=3;note.minLength=5;note.maxLength=400;note.required=true;note.placeholder='Describe what needs review without sensitive details.';
  const submit=add(form,'button','Submit correction request','btn');submit.type='submit';
  form.onsubmit=e=>{e.preventDefault();guard(async()=>{
   const out=await portalCall('agent-requests',{action:'request-change',category:select.value,note:note.value});
   const status=out.notification?.applicant==='accepted'?'Correction received. Confirmation email accepted by the email service.':'Correction received. Email delivery has not been confirmed; your request remains saved.';
   await refresh(status);
  });};
 }
 const refresh=async(feedback='')=>{
  try{
   const application=await portalCall('agent-requests',{action:'request-status'});
   let data=null;try{data=await portalCall('agent-commissions',{action:'mine'});}catch{}
   if(data?.appointmentStatus!=='active')data=null;
   current=data;allowed=true;const w=$('agentWorkspace');w.replaceChildren();w.hidden=false;$('agentSignIn').hidden=true;$('agentRefresh').hidden=false;$('agentSignOut').hidden=false;
   if(data){
    const h=add(w,'div','','record-head');const t=add(h,'div','','record-title');add(t,'h3',data.name);add(t,'p',data.certificate.organisation||'Individual recruiter','hint');add(t,'p','Appointment '+data.certificate.reference+' · '+data.certificate.effective+' to '+data.certificate.expires,'hint');add(h,'span','Active','status active');
    const actions=add(w,'div','','toolbar');const download=add(actions,'button','Download verified certificate PDF','btn');download.type='button';download.onclick=()=>guard(async()=>{await refresh();if(!current)throw Error('Active appointment required.');docs.download(await docs.certificate(current.certificate),'NEXTGENZ-recruiter-'+current.certificate.reference+'.pdf');});
    const v=add(actions,'a','Verify certificate','btn secondary');v.href='/agent-certificate-check.html';corrections(w,application,feedback);ui.render(w,data.statement);
   }else{
    add(w,'h3','Recruitment application');add(w,'p','Reference: '+application.id,'hint');add(w,'p','Application status: '+application.status,'notice');
    add(w,'p','No active authorised recruiter statement is available. Certificate and commission access require a signed, active appointment.','hint');
   }
   if(!data)corrections(w,application,feedback);
   $('agentStatus').textContent=data?'Active signed recruitment appointment':'Authenticated application access';
  }catch(e){hide();$('agentStatus').textContent='No active authorised recruiter access.';throw e;}
 };
 $('agentSignIn').onclick=()=>guard(async()=>{await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await auth.signInWithPopup(provider);await refresh();});
 $('agentRefresh').onclick=()=>guard(refresh);
 $('agentSignOut').onclick=()=>guard(async()=>{await auth.signOut();hide();$('agentStatus').textContent='Not signed in.';});
 auth.onAuthStateChanged(u=>{if(u&&!busy&&!allowed)guard(refresh);if(!u&&!busy){hide();$('agentStatus').textContent='Not signed in.';}});
})();
