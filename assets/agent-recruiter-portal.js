(()=>{'use strict';
 const $=id=>document.getElementById(id),ui=window.NextGenzRecruitmentLedger,docs=window.NextGenzAgentDocuments;
 const app=firebase.apps.find(a=>a.name==='nextgenzRecruiterPortal')||firebase.initializeApp({apiKey:'AIzaSyAdDwmCevroa5rKJ-GDDnUpIuXeI4K-2y0',authDomain:'nextgenz-centre.firebaseapp.com',projectId:'nextgenz-centre',appId:'1:697927821602:web:80e867407136e95bea9d7b'},'nextgenzRecruiterPortal'),auth=app.auth();
 let busy=false,allowed=false,current=null;
 const {add}=ui;
 const error=e=>{$('agentError').textContent=e||'';$('agentError').hidden=!e;};
 const lock=v=>{busy=v;document.body.classList.toggle('is-busy',v);['agentSignIn','agentRefresh','agentSignOut'].forEach(id=>$(id).disabled=v);};
 const guard=async(fn)=>{if(busy)return;lock(true);error('');try{await fn();}catch(e){error(e.message||'Protected statement unavailable.');}finally{lock(false);}};
 const hide=()=>{current=null;allowed=false;$('agentWorkspace').replaceChildren();$('agentWorkspace').hidden=true;$('agentRefresh').hidden=true;$('agentSignIn').hidden=false;$('agentSignOut').hidden=!auth.currentUser;};
 const refresh=async()=>{
  try{
   const user=auth.currentUser;if(!user||user.isAnonymous||!user.emailVerified)throw Error('Use your verified registration Google account.');
   const res=await fetch('/api/agent-commissions',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await user.getIdToken(false)},body:JSON.stringify({action:'mine'})});
   const data=await res.json().catch(()=>({message:'No verified recruiter statement available.'}));
   if(!res.ok||data.appointmentStatus!=='active')throw Error(data.message||'Recruitment account is not active.');
   current=data;allowed=true;const w=$('agentWorkspace');w.replaceChildren();w.hidden=false;$('agentSignIn').hidden=true;$('agentRefresh').hidden=false;$('agentSignOut').hidden=false;$('agentStatus').textContent='Active signed recruitment appointment';
   const h=add(w,'div','','record-head');const t=add(h,'div','','record-title');add(t,'h3',data.name);add(t,'p',data.certificate.organisation||'Individual recruiter','hint');add(t,'p','Appointment '+data.certificate.reference+' · '+data.certificate.effective+' to '+data.certificate.expires,'hint');add(h,'span','Active','status active');
   const actions=add(w,'div','','toolbar');const download=add(actions,'button','Download verified certificate PDF','btn');download.type='button';download.onclick=()=>guard(async()=>{await refresh();if(!current)throw Error('Active appointment required.');docs.download(await docs.certificate(current.certificate),'NEXTGENZ-recruiter-'+current.certificate.reference+'.pdf');});
   const v=add(actions,'a','Verify certificate','btn secondary');v.href='/agent-certificate-check.html';
   ui.render(w,data.statement);
  }catch(e){hide();$('agentStatus').textContent='No active authorised recruiter access.';throw e;}
 };
 $('agentSignIn').onclick=()=>guard(async()=>{await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await auth.signInWithPopup(provider);await refresh();});
 $('agentRefresh').onclick=()=>guard(refresh);
 $('agentSignOut').onclick=()=>guard(async()=>{await auth.signOut();hide();$('agentStatus').textContent='Not signed in.';});
 auth.onAuthStateChanged(u=>{if(u&&!busy&&!allowed)guard(refresh);if(!u&&!busy){hide();$('agentStatus').textContent='Not signed in.';}});
})();
