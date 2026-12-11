(() => {
 const root=document.documentElement;
 if(!root.hasAttribute('data-ng-painted')||!root.hasAttribute('data-ps-home'))return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 function isOff(){try{return sessionStorage.getItem('nextgenz-nexo-motion')==='off';}catch{return false;}}
 if(media.matches||isOff())return;
 const start=()=>{if(!document.querySelector('.ng-hero-wide-image'))return false;root.classList.add('ps-moving');setTimeout(()=>root.classList.remove('ps-moving'),3500);return true;};
 if(!start()){
    const node=document.getElementById('root');
    if(!node)return;
    const watch=new MutationObserver(()=>{if(start())watch.disconnect()});
    watch.observe(node,{childList:true,subtree:true});setTimeout(()=>watch.disconnect(),6000);
 }
 media.addEventListener('change',e=>{if(e.matches)root.classList.remove('ps-moving')});
})();
