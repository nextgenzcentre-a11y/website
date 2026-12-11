(() => {
 const root=document.documentElement;
 if(!root.hasAttribute('data-ng-painted'))return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const home=root.hasAttribute('data-ps-home');
 const off=()=>{try{return media.matches||sessionStorage.getItem('nextgenz-nexo-motion')==='off';}catch{return media.matches;}};
 const heroSelector='.ng-hero-wide-content,.wc-cover-copy,[data-ps-hero] .ng-fb-copy';
 const primary='.ng-home-signoff a,.ng-footer-consult .ng-footer-cta:first-child,.ng-slide-tab[aria-pressed="true"]';
 const secondary='.ng-solid-button,.ng-v7-uni-action,.ng-footer-consult .ng-footer-cta:not(:first-child),.ng-footer-consult button,.ng-slide-tab[aria-pressed="false"]';
 const reveals=[
   '.ng-study-plan-steps > li','.ng-section-heading','.ng-featured-card',
   '.ng-footer-consult-inner','.ps-scenes figure','.ps-editorial-panel',
   '.ng-why-reason','.ng-why-figure','.ng-preview-panorama','.ng-home-spotlight',
   '.ng-recognition-shell','.ng-service-card','.ng-step-card','.ng-article-card',
   'main .tile','main .catalog-wide > h2','main .article h2','main .section > .wrap > h2','#local-guide .place-card',
   '.ecd-reference','.wc-package','.nx-shop-tile','#collections .section-heading',
   '#journey .section-heading','main section > h2','main article > h2'
 ].join(',');
 const seen=new WeakSet();
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     if(!isIntersecting)continue;
     observer.unobserve(target);
     if(!off()&&!target.matches(':focus-within,:target')&&target.getBoundingClientRect().bottom>0){
       target.classList.add('ps-scroll-reveal');
     }
   }
 },{rootMargin:'0px 0px -18px 0px'}):null;
 // Do not animate protected routes or interfere with links, fragments, browser
 // history, checkout, or a user restoring an earlier scroll position.
 function syncPreference(){
   root.toggleAttribute('data-ps-motion-off',off());
 }
 window.addEventListener('pageswap',event=>{if(off())event.viewTransition?.skipTransition();});
 let nativeArrival=false;
 window.addEventListener('pagereveal',event=>{
   nativeArrival=Boolean(event.viewTransition);
   if(off())event.viewTransition?.skipTransition();
 });
 window.addEventListener('pageshow',event=>{
   if(event.persisted||off()||!document.referrer||location.hash)return;
   if(new URL(document.referrer).origin!==location.origin)return;
   if(performance.getEntriesByType('navigation')[0]?.type!=='navigate')return;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(nativeArrival||off())return;
     root.setAttribute('data-ps-page-arrival','');
     setTimeout(()=>root.removeAttribute('data-ps-page-arrival'),500);
   }));
 });
 document.addEventListener('animationend',event=>{
   if(event.animationName==='ng-scroll-reveal')event.target.classList?.remove('ps-scroll-reveal');
 });
 const tapEffects=new WeakMap();
 document.addEventListener('click',event=>{
   if(off()||!(event.target instanceof Element))return;
   const control=event.target.closest('button,summary,[role="button"],a[href^="#"]');
   if(!control||!control.animate||control.matches(':disabled,[aria-disabled="true"]'))return;
   tapEffects.get(control)?.cancel();
   tapEffects.set(control,control.animate([{scale:.97},{scale:1}],{duration:180,easing:'ease-out'}));
 });
 syncPreference();
 let timer, replay;
 const play=()=>{
   if(off())return;
   clearTimeout(timer);
   root.classList.remove('ps-moving');
   void root.offsetWidth;
   root.classList.add('ps-moving');
   timer=setTimeout(()=>root.classList.remove('ps-moving'),3500);
 };
 const labels={en:'Replay opening',ar:'أعد تشغيل المشهد',zh:'重播开场',fr:'Rejouer l’animation',ms:'Main semula animasi'};
 function enhance(){
   if(home){
     document.querySelectorAll(primary+','+secondary).forEach(n=>{
       const next=n.matches(primary)?'primary':'secondary';
       if(n.dataset.psControl!==next)n.dataset.psControl=next;
     });
   }
   if(observer&&!off())document.querySelectorAll(reveals).forEach(n=>{
     if(seen.has(n))return;
     const bounds=n.getBoundingClientRect();
     if(!bounds.height)return;
     seen.add(n);
     if(bounds.top>=window.innerHeight&&!n.parentElement?.closest(reveals))observer.observe(n);
   });
   const hero=document.querySelector(heroSelector);
   if(hero&&replay?.parentNode!==hero){
     replay=document.createElement('button');
     replay.type='button';replay.className='ps-replay';
     replay.textContent='↻ '+(labels[root.lang.split('-')[0]]||labels.en);
     replay.hidden=off();
     replay.addEventListener('click',play);
     hero.append(replay);
     play();
   }
 }
 media.addEventListener?.('change',()=>{
   syncPreference();
   if(off()){
     root.removeAttribute('data-ps-page-arrival');
     root.classList.remove('ps-moving');
     document.querySelectorAll('.ps-scroll-reveal').forEach(n=>n.classList.remove('ps-scroll-reveal'));
   }else enhance();
   if(replay)replay.hidden=off();
 });
 let queued=false;
 const watch=new MutationObserver(()=>{
   if(queued)return;
   queued=true;
   requestAnimationFrame(()=>{queued=false;enhance();});
 });
 enhance();
 const app=document.getElementById('root')||document.querySelector('main');
 if(app)watch.observe(app,{childList:true,subtree:true,...(home&&{attributes:true,attributeFilter:['aria-pressed']})});
})();
