'use strict';
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'../..');
const origin='https://www.nextgenzcentre.space';
const id=(process.env.NEXTGENZ_GA4_ID||'').trim();
if(!id || process.env.NEXTGENZ_GA4_STREAM_REVIEWED!=='1'){
  console.log('[analytics] disabled: a verified GA4 stream and reviewed collection settings are required');
  process.exit(0);
}
if(!/^G-[A-Z0-9]{6,15}$/.test(id))throw Error('Invalid NEXTGENZ_GA4_ID');
const isPrivate=p=>/(?:^|\/)(?:admin|portal(?:-app)?|account|login|student(?:portal)?|agent(?:portal)?|register(?:as)?(?:agent|student)|checkout|dashboard|payments?|apply)(?:\/|\.|$)/i.test(p);
const isPublic=p=>!isPrivate(p)&&(/^\/(?:en\/|ar\/|zh\/|fr\/|ms\/|ko\/|ja\/|kk\/)?$/.test(p)||/^\/(?:guides|programmes)\/[-\w./]*$/.test(p)||/^\/(?:privacy-policy|about-nextgenz-centre|why-malaysia)\.html$/.test(p)||/^\/(?:ar|zh|fr|ms|ko|ja|kk)\/(?:free-university-placement-malaysia|study-in-malaysia)\.html$/.test(p));
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
const routes=new Set(urls.filter(u=>u.origin===origin&&!u.search&&!u.hash&&isPublic(u.pathname)).map(u=>u.pathname));
routes.add('/privacy-policy.html');
const insert='<link rel="stylesheet" href="/assets/opt-in-analytics.css?v=2"><script defer data-nextgenz-ga4="'+id+'" src="/assets/opt-in-analytics.js?v=2"></script>';
let changed=0;
for(const route of routes){
  const rel=route.slice(1)+(route.endsWith('/')?'index.html':'');
  const file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)||!rel.endsWith('.html')||!fs.existsSync(file))continue;
  let html=fs.readFileSync(file,'utf8');
  if(!/<\/head>/i.test(html)||/name=["']robots["'][^>]*noindex/i.test(html))continue;
  if(!html.includes('data-nextgenz-ga4='))html=html.replace(/<\/head>/i,insert+'</head>');
  if(route==='/privacy-policy.html'&&!html.includes('id="ng-analytics-policy"')){
    html=html.replace('<h2>Google advertising</h2>','<h2 id="ng-analytics-policy">Optional website analytics</h2><p>If you choose to allow optional analytics, we use Google Analytics on public information pages to measure visits, broad traffic sources, and clicks on WhatsApp and student application links. This does not record your WhatsApp messages, form entries, or your activity inside student, agent or admin portals. Analytics is off until you agree. Use the “Analytics preferences” button to change your choice.</p><h2>Google advertising</h2>');
  }
  fs.writeFileSync(file,html);changed++;
}
if(!changed)throw Error('Analytics enabled but no public pages were processed');
console.log('[analytics] Opt-in measurements enabled for '+changed+' public pages');
