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
      header.addEventListener('click', event => {
        const auto=event.target.closest('[data-ng-autotranslate]');
        const link=event.target.closest('a[data-edition]');
        if(auto){
          const code=auto.dataset.ngAutotranslate;
          if(!['es','ru','tr','id'].includes(code))return;
          document.cookie='googtrans=/en/'+code+'; path=/';
          document.cookie='googtrans=/en/'+code+'; path=/; domain='+location.hostname;
          menus.forEach(menu=>{menu.open=false;});
          const select=document.querySelector('.goog-te-combo');
          if(select && [...select.options].some(option=>option.value===code)){
            select.value=code;select.dispatchEvent(new Event('change'));
          }else if(location.pathname==='/')location.reload();
          else location.assign('/');
        }else if(link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey){
          if(link.hreflang==='en'){
            document.cookie='googtrans=; Max-Age=0; path=/';
            document.cookie='googtrans=; Max-Age=0; path=/; domain='+location.hostname;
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
