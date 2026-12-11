(() => {
 const root=document.documentElement;
 if(!root.hasAttribute('data-ng-painted'))return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const home=root.hasAttribute('data-ps-home');
 const off=()=>{try{return media.matches||sessionStorage.getItem('nextgenz-nexo-motion')==='off';}catch{return media.matches;}};
 const heroSelector='.ng-hero-wide-content,.wc-cover-copy,[data-ps-hero] .ng-fb-copy';
 const primary='.ng-home-signoff a,.ng-footer-consult .ng-footer-cta:first-child,.ng-slide-tab[aria-pressed="true"]';
 const secondary='.ng-solid-button,.ng-v7-uni-action,.ng-footer-consult .ng-footer-cta:not(:first-child),.ng-footer-consult button,.ng-slide-tab[aria-pressed="false"]';
 const reveals='.ng-study-plan-steps > li,.ng-section-heading,.ng-featured-row,.ng-featured-card,.ng-footer-consult-inner,.ps-scenes figure,.ps-editorial-panel,.ng-why-reason,.ng-why-figure,.tile:has(.ng-card-photo),#local-guide .place-card';
 const seen=new WeakSet();
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
   entries.forEach(({target,isIntersecting})=>{
     if(!isIntersecting)return;
     observer.unobserve(target);
     if(!off()&&!target.matches(':focus-within'))target.classList.add('ps-in-view');
   });
 },{threshold:.18}):null;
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
   document.querySelectorAll(reveals).forEach(n=>{
     if(seen.has(n))return;
     seen.add(n);
     if(!off())observer?.observe(n);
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
   if(off())root.classList.remove('ps-moving');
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
 if(app&&home)watch.observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
})();
