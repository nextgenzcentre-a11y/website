(()=>{
'use strict';
const $=id=>document.getElementById(id),form=$('agentForm'),docs=()=>window.NextGenzAgentDocuments;
let result=null,busy=false,sdkPromise;
function friendlyAuthError(e,fallback){
 const code=e?.code||'';
 if(code==='auth/unauthorized-domain')return 'Google sign-in is not authorised on this address. Use the official www.nextgenzcentre.space website when available or an authorised preview. Contact NextGenz if the issue continues.';
 if(code==='auth/operation-not-allowed')return 'Google sign-in is not yet enabled. No data was submitted. Contact NextGenz for assistance.';
 if(code==='auth/popup-blocked')return 'Your browser blocked Google sign-in. Allow pop-ups for this website and try again.';
 if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return 'Google sign-in was cancelled. Please try again on your verified account.';
 return e?.message||fallback;
}

function error(text,target='error'){const el=$(target);el.textContent=text;el.hidden=!text;}
function state(){
 const org=$('kind').value==='organisation';$('orgField').hidden=!org;$('organisation').required=org;if(!org)$('organisation').value='';$('nameLabel').textContent=org?'Full name of authorised contact':'Full name';
}
$('kind').addEventListener('change',state);state();
function data(){
 const f=new FormData(form);if(!docs())throw new Error('The document generator did not load. Please reload.');
 return docs().validate({kind:f.get('kind'),name:f.get('name'),organisation:f.get('organisation')||'',country:f.get('country'),email:f.get('email'),phone:f.get('phone')});
}
function lock(v){busy=v;$('submit').disabled=v;$('draftOnly').disabled=v;$('submit').textContent=v?'Preparing…':'Sign in with Google and submit application';}
function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error('Secure registration could not connect. No application was submitted.'));document.head.append(s);});}
async function secureToken(){
 if(!sdkPromise)sdkPromise=(async()=>{
  // Authentication SDK only. No database SDK or legacy portal data access on this page.
  await loadScript('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
  await loadScript('https://www.gstatic.com/firebasejs/10.13.0/firebase-auth-compat.js');
  const app=firebase.apps.find(a=>a.name==='nextgenzRecruitment')||firebase.initializeApp({apiKey:'AIzaSyAdDwmCevroa5rKJ-GDDnUpIuXeI4K-2y0',authDomain:'nextgenz-centre.firebaseapp.com',projectId:'nextgenz-centre',appId:'1:697927821602:web:80e867407136e95bea9d7b'},'nextgenzRecruitment');
  return app.auth();
 })().catch(e=>{sdkPromise=null;throw e;});
 const auth=await sdkPromise;
 // Do not sign the existing administrator out or alter their account.
 const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
 const user=(await auth.signInWithPopup(provider)).user;
 if(!user||user.isAnonymous||!user.emailVerified||String(user.email||'').toLowerCase()!==String($('email').value).trim().toLowerCase())throw new Error('Use a verified Google account matching the application email, or prepare a local draft only.');return user.getIdToken(false);
}
async function download(kind,record,target='pdfError'){
 try{error('',target);const pdf=await docs()[kind](record);docs().download(pdf,'NEXTGENZ-'+kind+'-'+record.id+'.pdf');}
 catch(err){error(err.message||'Could not generate your PDF. Try again.',target);}
}
$('draftOnly').addEventListener('click',async()=>{
 if(busy)return;lock(true);error('');
 try{const d=data();await download('agreement',{...d,id:'draft-'+crypto.randomUUID()},'error');}
 catch(e){error(e.message||'Please complete the form.');}finally{lock(false);}
});
form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy||result)return;lock(true);error('');
 try{
  const d=data();if(!$('consent').checked)throw new Error('Please read and acknowledge the privacy notice.');
  const token=await secureToken();
  const res=await fetch('/api/agent-requests',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},cache:'no-store',body:JSON.stringify({action:'submit',data:{...d,consent:true}})});
  const payload=await res.json().catch(()=>({message:'Protected registration unavailable. No application was confirmed.'}));
  if(!res.ok||payload.status!=='pending'||!payload.id)throw new Error(payload.message||'No application was confirmed.');
  result={...d,id:payload.id,submittedAt:payload.submittedAt};$('reference').textContent=result.id;form.reset();form.hidden=true;$('success').hidden=false;
  const receipt=document.createElement('p');receipt.className='hint';receipt.setAttribute('role','status');
  receipt.textContent=payload.notification?.applicant==='accepted'?'Confirmation email accepted by the email service. Check your inbox or spam folder.':'Your application is saved. Email delivery has not been confirmed; keep this reference and acknowledgement PDF. Management can reconcile the notification.';
  const success=$('success');(success.querySelector('.result')||success).append(receipt);
  await download('agreement',result);
 }catch(err){error(friendlyAuthError(err,'Application not confirmed. Please retry or prepare a local draft.'));}finally{lock(false);}
});
$('downloadDraft').addEventListener('click',()=>result&&download('agreement',result));
$('downloadAck').addEventListener('click',()=>result&&download('acknowledgement',result));
})();
