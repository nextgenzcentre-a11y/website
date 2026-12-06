(function guide(){
  'use strict';
  // Match natural search phrases and common typing errors without publishing typo text.
  const normalize=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const ignored=new Set(['in','at','the','near','for','of','to','a','and']);
  function distance(a,b){
    let prev=Array.from({length:b.length+1},(_,i)=>i),older;
    for(let i=1;i<=a.length;i++){
      const row=[i];
      for(let j=1;j<=b.length;j++){
        row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
        if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],older[j-2]+1);
      }
      older=prev;prev=row;
    }
    return prev[b.length];
  }
  function matches(search,value){
    const term=normalize(value),haystack=normalize(search);
    if(!term||haystack.includes(term))return true;
    const words=haystack.split(' '),query=term.split(' ').filter(t=>!ignored.has(t));
    if(!query.length)return true;
    return query.every(t=>words.some(w=>w.startsWith(t)||(t.length>=5&&Math.abs(w.length-t.length)<=(t.length>=8?2:1)&&distance(t,w)<=(t.length>=8?2:1))));
  }
  for(const controls of document.querySelectorAll('[data-filter-for]')){
    const box=document.getElementById(controls.dataset.filterFor);
    const cards=[...box.querySelectorAll('[data-stay-card]')];
    const input=controls.querySelector('input'), select=controls.querySelector('select'), count=controls.querySelector('output');
    function filter(){
      const term=input.value.trim().toLowerCase();
      let visible=0;
      for(const card of cards){
        card.hidden=!(matches(card.dataset.search,term)&&(!select.value||select.value===card.dataset.region));
        if(!card.hidden)visible++;
      }
      count.textContent=visible?`${visible} ${visible===1?'match':'matches'}`:'No matches. Try another name or destination.';
    }
    input.addEventListener('input',filter); select.addEventListener('change',filter);
    controls.hidden=false; filter();
  }
  const network=document.querySelector('#ng-map');
  if(network){
    window.addEventListener('message',event=>{
      if(event.origin!==location.origin||event.source!==network.contentWindow||event.data?.type!=='ng-accommodation-map-height')return;
      const height=event.data.height;
      if(Number.isFinite(height))network.style.height=Math.min(2400,Math.max(300,height))+'px';
    });
  }
  const viewer=document.querySelector('dialog.lightbox');
  if(!viewer||!viewer.showModal)return;
  const image=viewer.querySelector('img'), caption=viewer.querySelector('.viewer-caption');
  let pictures=[], offset=0, trigger=null, touchStart=null;
  function show(next){
    offset=(next+pictures.length)%pictures.length;
    const thumb=pictures[offset];
    image.alt=thumb.alt; image.src=thumb.currentSrc||thumb.src;
    caption.textContent=`Photo ${offset+1} of ${pictures.length} · ${thumb.closest('details.unit').id.toUpperCase()}`;
  }
  function enable(unit){
    if(!unit.open)return;
    for(const thumb of unit.querySelectorAll('img[data-enlarge]')){
      if(thumb.parentElement.matches('button.photo'))continue;
      const button=document.createElement('button');
      button.type='button';button.className='photo';button.setAttribute('aria-label','Enlarge '+thumb.alt);
      thumb.replaceWith(button);button.appendChild(thumb);
    }
  }
  for(const unit of document.querySelectorAll('.unit')){
    enable(unit);
    unit.addEventListener('toggle',()=>enable(unit));
  }
  function followReference(){
    const selected=document.getElementById(location.hash.slice(1).toLowerCase());
    if(selected?.matches('.unit')){selected.open=true;enable(selected);selected.scrollIntoView({block:'start'});}
  }
  window.addEventListener('hashchange',followReference);followReference();
  document.addEventListener('click',event=>{
    const button=event.target.closest('button.photo');
    if(!button)return;
    trigger=button;
    pictures=[...button.closest('.unit').querySelectorAll('img[data-enlarge]')];
    show(pictures.indexOf(button.querySelector('img')));
    viewer.showModal();
  });
  viewer.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button?.hasAttribute('data-close'))viewer.close();
    if(button?.hasAttribute('data-step'))show(offset+Number(button.dataset.step));
  });
  viewer.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();show(offset+(event.key==='ArrowRight'?1:-1));}
  });
  // Leave vertical scrolling and pinch zoom to the browser.
  image.addEventListener('touchstart',event=>{
    const point=event.touches.length===1?event.touches[0]:null;
    touchStart=point?{id:point.identifier,x:point.clientX,y:point.clientY}:null;
  },{passive:true});
  image.addEventListener('touchend',event=>{
    const start=touchStart;
    touchStart=null;
    if(!start||event.touches.length||pictures.length<2)return;
    const end=Array.from(event.changedTouches).find(point=>point.identifier===start.id);
    if(!end)return;
    const dx=end.clientX-start.x,dy=end.clientY-start.y;
    if(Math.abs(dx)>=50&&Math.abs(dx)>=1.5*Math.abs(dy))show(offset+(dx<0?1:-1));
  },{passive:true});
  image.addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
  viewer.addEventListener('close',()=>{touchStart=null;image.removeAttribute('src');if(trigger?.isConnected)trigger.focus();});
})();
