(() => {
  const definition=document.getElementById('ng-shared-home-dictionary');
  if(!definition) return;
  const config=JSON.parse(definition.textContent);
  const root=document.getElementById('root');
  if(!root) return;
  const labels=new Map(Object.entries(config.labels));
  const available=new Set(config.routes);
  const lang=config.lang;
  const blocked='script,style,svg,code,pre,textarea,[data-no-translate],[translate="no"],[contenteditable="true"]';
  const attrs=['alt','title','placeholder','aria-label','aria-description'];
  const normalize=value=>value.trim().replace(/\s+/g,' ');
  const dynamic = [
    [/^Automatically updated from online education news\s*·\s*(\d+) stories loaded$/i, 'Automatically updated from online education news · {count} stories loaded'],
    [/^([\d]+) universities in our programme finder$/i,'{count} universities in our programme finder'],
    [/^Example finder tuition:\s*(.+)$/i,'Example finder tuition: {count}']
  ];
  function label(value) {
    const key=normalize(value);
    if(labels.has(key))return labels.get(key);
    for(const [rule,pattern] of dynamic){
      const match=key.match(rule);
      if(match&&labels.has(pattern))return labels.get(pattern).replace('{count}',match[1].replace(/Per Semester/gi,term=>labels.get('Per Semester')||term));
    }
    if(key.includes(' · ')){
      const pieces=key.split(' · ');
      const after=pieces.map(piece=>labels.get(piece)||piece);
      if(after.some((piece,i)=>piece!==pieces[i]))return after.join(' · ');
    }
    return value;
  }
  function allowed(element) {
    return element && !element.closest(blocked);
  }
  function text(node) {
    const original=node.nodeValue;
    const translated=label(original);
    if(original===translated) return;
    if(node.parentElement?.matches('option:not([value])')){
      node.parentElement.setAttribute('value',original.trim());
    }
    node.nodeValue=original.replace(/^(\s*)[\s\S]*?(\s*)$/, (_,before,after)=>before+translated+after);
  }
  function link(a) {
    if(a.hasAttribute('lang')||a.hasAttribute('hreflang')||a.hasAttribute('data-edition'))return;
    const href=a.getAttribute('href');
    if(!href||!href.startsWith('/')||href.startsWith('//'))return;
    const u=new URL(href,location.origin);
    const p=u.pathname;
    let next=p;
    if(p==='/') {
      // Private portal destinations are handled by the site's own router.
      if(u.searchParams.get('open')==='admin'||/^#\/?(?:register|student|agent|portals)/i.test(u.hash)) return;
      next='/'+lang+'/';
    } else if((lang==='ar'||lang==='zh') && p.startsWith('/programmes/') && !/^\/programmes\/(?:ar|zh|find)\//.test(p)) {
      const candidate=p.replace('/programmes/','/programmes/'+lang+'/');
      if(available.has(candidate))next=candidate;
    } else if(p==='/services/free-university-placement-malaysia.html')next='/'+lang+'/free-university-placement-malaysia.html';
    else if(['/guides/summer-camp-malaysia/','/guides/english-summer-camp-malaysia.html'].includes(p))next='/guides/'+lang+'/summer-camp-malaysia/';
    else if(p==='/guides/how-to-study-in-malaysia.html')next='/'+lang+'/study-in-malaysia.html';
    else if(config.campPath&&/^\/guides\/(?:winter-camp-malaysia\/|summer-winter-camps-malaysia\.html)$/.test(p))next=config.campPath;
    if(next!==p)a.setAttribute('href',next+u.search+u.hash);
  }
  function element(el) {
    for(const attr of attrs){
      if(!el.hasAttribute(attr))continue;
      const before=el.getAttribute(attr), after=label(before);
      if(before!==after)el.setAttribute(attr,after);
    }
    if(el.matches('a[href]'))link(el);
  }
  function translate(node) {
    if(node.nodeType===3){if(allowed(node.parentElement))text(node);return;}
    if(node.nodeType!==1||!allowed(node))return;
    element(node);
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
      acceptNode(n){return n.nodeType===1&&n.matches(blocked)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}
    });
    while(walker.nextNode()){
      const n=walker.currentNode;
      if(n.nodeType===3)text(n);else element(n);
    }
  }
  let pending=new Set(), queued=false;
  const ownScope=n=>root.contains(n)||!!(n.nodeType===1?n:n.parentElement)?.closest('.ng-nexo-guide');
  function run() {
    queued=false;
    const nodes=[...pending];
    pending.clear();
    for(const n of nodes) {
      if(n.isConnected && ownScope(n) && !nodes.some(parent=>parent!==n&&parent.nodeType===1&&parent.contains(n)))translate(n);
    }
  }
  function schedule(n){pending.add(n);if(!queued){queued=true;queueMicrotask(run);}}
  translate(root);
  new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='childList'){r.addedNodes.forEach(n=>{if(ownScope(n))schedule(n);});}
      else if(ownScope(r.target))schedule(r.target);
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['href',...attrs]});
})();
