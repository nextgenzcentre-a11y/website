// Keep the visitor's motion choice while they move between public pages in this tab.
const choiceKey = 'nextgenz-nexo-motion';
let enabled = true;
try { enabled = sessionStorage.getItem(choiceKey) !== 'off'; } catch {}

export function mountNexo(main, bird, toggle, signal) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const protectedUi = 'header, #navbar, #public-mobile-menu, footer, .nexo-sitewide-switch, a.fixed[href*="wa.me"], [role="dialog"], dialog[open], [popover], .fc-consent-root, .fc-dialog-container';
  const controls = 'a, button, input, select, textarea, summary';
  const landmarks = '[data-perch], h1, h2, h3, label';
  const copy = 'h1, h2, h3, p, li, dt, dd, label, .ng-eyebrow, .ng-gold-eyebrow, .ng-hero-trust, .ng-hero-scroll-hint';
  let target, pointer, point, size, moving = false;
  let landing, clickFrame, scrollWait, focusUntil = 0, lookFrame = 0, idleTimer;
  const active = () => enabled && !motion.matches && !document.hidden;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const onscreen = (r, h) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < h;
  function textLines(el) {
    const range = document.createRange();
    range.selectNodeContents(el);
    return [...range.getClientRects()];
  }
  function layout() {
    const w = document.documentElement.clientWidth, h = innerHeight;
    const bw = bird.offsetWidth, bh = bird.offsetHeight;
    const rectangles = elements => Array.from(elements, el => el.getBoundingClientRect()).filter(r => onscreen(r, h));
    const blocks = rectangles(document.querySelectorAll(protectedUi)).concat(rectangles(main.querySelectorAll(controls)));
    for (const el of main.querySelectorAll(copy)) {
      if (onscreen(el.getBoundingClientRect(), h)) blocks.push(...textLines(el));
    }
    return {w,h,bw,bh,blocks};
  }
  function safe(r, l) {
    const {w,h,bw,bh,blocks} = l;
    const top = r.top, mid = r.left+r.width/2;
    const candidates = [
      [mid-bw/2,top-bh-7], [r.right-bw,top-bh-7], [r.left,top-bh-7],
      [r.right+10,top+(r.height-bh)/2], [r.left-bw-10,top+(r.height-bh)/2],
      [mid-bw/2,r.bottom+9], [r.right-bw,r.bottom+9],
      [r.right+10,top-bh-7], [r.left-bw-10,top-bh-7],
      [r.left,top-bh-25], [r.right-bw,top-bh-25]
    ];
    // A wrapped mobile heading can leave its nearest clear space above the eyebrow or below the next line.
    for (let gap=32; gap<=160; gap+=16) {
      for (const x of [mid-bw/2, r.right-bw, r.left]) {
        candidates.push([x,top-bh-gap], [x,r.bottom+gap]);
      }
    }
    for (const c of candidates) {
      const x=clamp(c[0],8,w-bw-8), y=c[1];
      if (y<8 || y+bh>h-8 || w<bw+16) continue;
      if (!blocks.some(b=>x-3<b.right && x+bw+3>b.left && y-3<b.bottom && y+bh+3>b.top)) return {x,y};
    }
    return null;
  }
  function watch() {
    lookFrame = 0;
    if (!point || moving || !active()) return;
    const {bw,bh}=size;
    const dx = pointer ? pointer.x - (point.x+bw/2) : bw;
    const dy = pointer ? pointer.y - (point.y+bh*.36) : 0;
    if (Math.abs(dx)>8) bird.style.setProperty('--face',dx<0?'-1':'1');
    bird.style.setProperty('--look',clamp(dy/12,-12,12)+'deg');
  }
  function relocate(next, el, l) {
    const previous = point;
    const changed = !previous || Math.hypot(next.x-previous.x,next.y-previous.y)>8;
    const onstage = bird.classList.contains('present');
    point=next; target=el; size={bw:l.bw,bh:l.bh};
    bird.style.transform='translate3d('+next.x+'px,'+next.y+'px,0)';
    bird.classList.remove('scrolling');
    bird.classList.add('present');
    if (onstage && previous && changed) {
      moving=true;
      bird.style.setProperty('--face',next.x<previous.x?'-1':'1');
      bird.style.setProperty('--look','-7deg');
      bird.classList.add('in-flight');
      clearTimeout(landing);
      landing=setTimeout(()=>{moving=false;bird.classList.remove('in-flight');watch();},650);
    } else if (!moving) watch();
  }
  function choose(preferred, rotate=false) {
    if (!active()) return;
    const l=layout();
    const visible=Array.from(main.querySelectorAll(landmarks), el=>{
      const r=el.getBoundingClientRect();
      return [el,r,onscreen(r,l.h)?safe(r,l):null];
    }).filter(entry=>entry[2]);
    if (preferred?.isConnected && main.contains(preferred)) {
      const r=preferred.getBoundingClientRect();
      const p=onscreen(r,l.h)&&safe(r,l);
      if(p){relocate(p,preferred,l);return;}
      // Dense layouts may need the next-nearest safe spot.
      if(onscreen(r,l.h)&&visible.length){
        const d=e=>Math.hypot(r.left-e[1].left,r.top-e[1].top);
        visible.sort((a,b)=>d(a)-d(b));
        relocate(visible[0][2],visible[0][0],l);return;
      }
    }
    if (!visible.length) {
      // Long sections can have no visible headings; try the quiet outer margins.
      const margin = Math.min(64,l.w*.05);
      const right = l.w-l.bw-margin;
      const xs = point && point.x > l.w*.5 ? [margin,right] : [right,margin];
      for (const cy of [l.h*.38,l.h*.61,l.h*.23]) {
        for (const x of xs) {
          const y = Math.round(cy);
          if (x<8 || y<8 || x+l.bw>l.w-8 || y+l.bh>l.h-8) continue;
          if (!l.blocks.some(b=>x-3<b.right && x+l.bw+3>b.left && y-3<b.bottom && y+l.bh+3>b.top)){
            relocate({x,y},null,l);
            return;
          }
        }
      }
      bird.classList.remove('present','scrolling');point=null;return;
    }
    const i=visible.findIndex(entry=>entry[0]===target);
    const next=visible[i<0?0:rotate?(i+1)%visible.length:i];
    relocate(next[2],next[0],l);
  }
  function pause() {
    clearTimeout(landing);clearTimeout(scrollWait);clearInterval(idleTimer);
    cancelAnimationFrame(lookFrame);cancelAnimationFrame(clickFrame);
    lookFrame=0;pointer=null;
    moving=false;point=null;target=null;scrollWait=0;
    bird.classList.remove('present','scrolling','in-flight');
  }
  function sync() {
    toggle.hidden=motion.matches;
    toggle.setAttribute('aria-pressed',String(enabled&&!motion.matches));
    pause();
    bird.hidden=!active();
    if(!active()) return;
    choose();
    idleTimer=setInterval(()=>{if(Date.now()>focusUntil&&!scrollWait)choose(null,true);},6200);
  }
  toggle.addEventListener('click',()=>{
    enabled=!enabled;
    try { sessionStorage.setItem(choiceKey,enabled?'on':'off'); } catch {}
    sync();
  },{signal});
  document.addEventListener('pointermove',e=>{
    if(!active()||e.pointerType==='touch') return;
    pointer={x:e.clientX,y:e.clientY};
    if(!lookFrame)lookFrame=requestAnimationFrame(watch);
  },{passive:true,signal});
  document.documentElement.addEventListener('pointerleave',()=>{pointer=null;watch();},{signal});
  document.addEventListener('click',e=>{
    if(!active()||e.defaultPrevented||e.target===toggle||!(e.target instanceof Element)||!main.contains(e.target)) return;
    let el=e.target.closest('a,button,input,select,label,summary,[data-perch],h1,h2,h3');
    if(!el)return;
    if(el.matches('a[href^="#"]')){
      const section=document.getElementById(el.getAttribute('href').slice(1));
      el=section?.querySelector(landmarks)||section||el;
    } else if(el.matches('label')&&el.control){
      el=el.control;
    }
    focusUntil=Date.now()+5400;
    cancelAnimationFrame(clickFrame);
    // Let the browser focus the field or follow the link before measuring a perch.
    clickFrame=requestAnimationFrame(()=>choose(el));
  },{passive:true,signal});
  addEventListener('scroll',()=>{
    if(!active())return;
    clearTimeout(scrollWait);
    bird.classList.add('scrolling');
    scrollWait=setTimeout(()=>{scrollWait=0;choose(Date.now()<focusUntil?target:null);},115);
  },{passive:true,signal});
  addEventListener('resize',()=>{if(active())choose(target);},{passive:true,signal});
  document.addEventListener('visibilitychange',sync,{signal});
  motion.addEventListener('change',sync,{signal});
  signal.addEventListener('abort',()=>{
    pause();
    bird.hidden=true;
    toggle.hidden=true;
  },{once:true});
  sync();
}
