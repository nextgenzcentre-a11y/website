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
    if(['portals','agents','articles'].includes(key)){location.replace('/portal-app.html'+search+location.hash);return;}
    if(key==='about')location.replace('/about-nextgenz-centre.html');
    if(key==='contact')document.getElementById('footer')?.scrollIntoView();
  }
  addEventListener('hashchange', () => { publicEntry(); revealTarget(); });
  publicEntry(); revealTarget();
})();
