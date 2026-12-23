(() => {
  const header = document.querySelector('[data-site-header]');
  if (header) {
    const menus = [...header.querySelectorAll('details')];
    header.addEventListener('toggle', event => {
      if (event.target.open) menus.filter(menu => menu !== event.target && !menu.contains(event.target) && !event.target.contains(menu)).forEach(menu => { menu.open = false; });
    }, true);
    document.addEventListener('click', event => {
      if (!header.contains(event.target) || event.target.closest('a')) menus.forEach(menu => {menu.open=false;});
    });
    // Send only the published page URL after an explicit translation request.
    header.addEventListener('click', event => {
      const button=event.target.closest('[data-translate-page]');
      if(!button)return;
      const page=new URL(document.querySelector('link[rel="canonical"]')?.href || location.href);
      const target=new URL('https://translate.google.com/translate');
      target.searchParams.set('sl','auto');
      target.searchParams.set('tl',button.dataset.translatePage);
      target.searchParams.set('u','https://www.nextgenzcentre.space'+page.pathname);
      window.open(target.href,'_blank','noopener,noreferrer');
      menus.forEach(menu=>{menu.open=false;});
    });
    if(header.hasAttribute('data-ng-home-header')){
      const key='ng-auto-language';
      const supported=['es','ru','tr','id'];
      const clear=()=>{
        try { sessionStorage.removeItem(key); } catch {}
        const expire='googtrans=; Max-Age=0; path=/';
        document.cookie=expire;
        document.cookie=expire+'; domain='+location.hostname;
        if(/(^|\.)nextgenzcentre\.space$/.test(location.hostname))
          document.cookie=expire+'; domain=nextgenzcentre.space';
      };
      const selected=()=>{try{return sessionStorage.getItem(key);}catch{return null;}};
      const active=selected();
      const english=location.pathname==='/'||location.pathname==='/index.html';
      if(english && supported.includes(active)){
        document.cookie='googtrans=/en/'+active+'; path=/';
        const widget=document.createElement('script');
        widget.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        document.head.append(widget);
      }else clear();
      window.addEventListener('pageshow',event=>{
        if(event.persisted && english && active!==selected())location.reload();
      });
      header.addEventListener('click', event => {
        const auto=event.target.closest('[data-ng-autotranslate]');
        const link=event.target.closest('a[data-edition]');
        if(auto){
          const code=auto.dataset.ngAutotranslate;
          if(!supported.includes(code))return;
          clear();
          try { sessionStorage.setItem(key,code); } catch {
            const url=new URL('https://translate.google.com/translate');
            url.searchParams.set('tl',code);
            url.searchParams.set('u','https://www.nextgenzcentre.space/');
            location.assign(url.href);
            return;
          }
          if(english)location.reload();
          else location.assign('/');
        }else if(link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey){
          clear();
          // A same-document hash navigation leaves the translated DOM in place.
          if(link.hreflang==='en' && english){
            event.preventDefault();
            location.reload();
            return;
          }
          if(/^#(?:universities|services|process|faq|contact|articles|student-life)$/.test(location.hash)){
            const next=new URL(link.href);
            next.hash=location.hash;
            event.preventDefault();location.assign(next);
          }
        }else if(event.target.closest('[data-ng-home-finder]') && document.querySelector('#root .ng-market')){
          event.preventDefault();
          window.dispatchEvent(new CustomEvent('ng-open-program-finder',{detail:{}}));
        }
      });
    }
    header.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const open = event.target.closest('details[open]') || [...menus].reverse().find(menu => menu.open);
      if(open) { open.open = false; open.querySelector('summary').focus(); }
    });
  }
  function revealTarget() {
    let id; try {id=decodeURIComponent(location.hash.slice(1));} catch {return;}
    const target = document.getElementById(id);
    if (!target) return;
    const closed = target.closest('details:not([open])');
    if (closed) {closed.open = true; target.scrollIntoView();}
  }
  function publicEntry() {
    if (!document.querySelector('.nz-home')) return;
    const key = location.hash.replace(/^#\/?/, '').toLowerCase();
    const search = location.search;
    const query=new URLSearchParams(search);
    if(query.get('open')==='admin'){location.replace('/portal-app.html'+search+location.hash);return;}
    const portal = {student:'student',studentportal:'student',agent:'agent',agentportal:'agent',registerasstudent:'registerasstudent',registerstudent:'registerasstudent',registerasagent:'registerasagent',registeragent:'registerasagent'};
    if(portal[key]){location.replace('/'+portal[key]+search);return;}
    if(key==='about')location.replace('/about-nextgenz-centre.html');
    if(key==='contact')document.getElementById('footer')?.scrollIntoView();
  }
  addEventListener('hashchange', () => { publicEntry(); revealTarget(); });
  publicEntry(); revealTarget();
})();
