// Install the optional mascot only into published public HTML after the page generators.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'../..');
const excluded = /(?:^|\/)(?:admin|portal-app|student|agent|studentportal|agentportal|registerasstudent|registerasagent|login|account|dashboard|checkout|cart|payment)(?:\/|\.html|$)/i;
const sitemap = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const assets = '<link rel="stylesheet" href="/assets/nexo/nexo.css?v=sitewide1"><script type="module" data-nexo-sitewide src="/assets/nexo/nexo-sitewide.js?v=sitewide1"></script>';
const paths = new Set(['/', '/ar/', '/zh/', '/fr/', '/ms/', '/shop/']);
for (const [,loc] of sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)) {
  const url = new URL(loc.trim());
  if (['nextgenzcentre.space','www.nextgenzcentre.space'].includes(url.hostname)) paths.add(url.pathname);
}
const touched = new Set();
for (const route of paths) {
  if (excluded.test(route)) continue;
  const relative = route.replace(/^\//,'');
  const candidates = relative.endsWith('/') || !relative
    ? [relative+'index.html'] : relative.endsWith('.html')
      ? [relative] : [relative+'/index.html',relative+'.html'];
  const file = candidates.map(p=>path.resolve(root,p))
    .find(p=>p.startsWith(root+path.sep) && fs.existsSync(p) && fs.statSync(p).isFile());
  if (!file || touched.has(file)) continue;
  const html = fs.readFileSync(file,'utf8');
  if (html.includes('data-nexo-sitewide')) {touched.add(file);continue;}
  if (!/<\/head>/i.test(html) || !/<body(?:\s|>)/i.test(html)) continue;
  const head = html.slice(0, html.toLowerCase().indexOf('</head>'));
  if (/<meta\b[^>]*\bname=["']robots["'][^>]*\bnoindex\b/i.test(head) ||
      /<input\b[^>]*\btype=["']password["']/i.test(html)) continue;
  fs.writeFileSync(file,html.replace(/<\/head>/i,assets+'</head>'));
  touched.add(file);
}
for (const required of ['index.html','shop/index.html','programmes/find/index.html','ar/index.html','zh/index.html']) {
  if (!touched.has(path.join(root,required))) throw Error('Nexo missing from public '+required);
}
for (const privateFile of ['portal-app.html','admin/index.html','registerasstudent/index.html','checkout/index.html']) {
  const file=path.join(root,privateFile);
  if(fs.existsSync(file) && fs.readFileSync(file,'utf8').includes('data-nexo-sitewide')) throw Error('Nexo entered private '+privateFile);
}
console.log('Nexo roaming installed on '+touched.size+' public pages.');
