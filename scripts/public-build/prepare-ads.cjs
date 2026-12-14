// Build distinct public and private documents from the same React application.
// Ads are loaded only on the public homepage and eligible static documents.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const {configureHomeArtwork}=require('./public-editorial-art.cjs');
const {css:footerLayoutCss}=require('./footer-layout.cjs');
const publisher = 'ca-pub-4481064346396356';
const meta = '<meta name="google-adsense-account" content="'+publisher+'">';
const ad = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher+'" crossorigin="anonymous"></script>';
const index = fs.readFileSync(path.join(root,'index.html'),'utf8');
const bundle = fs.readFileSync(path.join(root,'programmes/site-assets/public-app.js'),'utf8');
if (!bundle.includes('Reconnecting automatically') || /Could not (?:establish|verify) the database session/.test(bundle)) {
  throw Error('Firebase bundle is stale; stop publishing');
}
if (!index.includes(meta) || /<script[^>]+src=["'][^"']*adsbygoogle\.js/i.test(index)) throw Error('Expected clean source document');
const documentHtml = index.replace(/<script type="text\/plain" id="app-source">[\s\S]*?<\/script>/, '').replace('src="/programmes/site-assets/public-app.js"','src="/programmes/site-assets/public-app.js?v=20261214-footer"').replace('</head>','<style id="ng-footer-layout">'+footerLayoutCss+'</style></head>');
if (documentHtml.length >= index.length || documentHtml.includes('id="app-source"')) throw Error('Could not strip duplicate app source from deployed HTML');
const publicSections = '<script>(function(){function returnToPublic(){if(location.search)return;var key=location.hash.slice(1).toLowerCase();if(key==="home"){location.replace("/");return;}if(["services","universities","process","accommodation","contact","student-life","portals","agents","articles"].includes(key))location.replace("/#"+key);}returnToPublic();window.addEventListener("hashchange",returnToPublic);})();</script>';
const privateDoc = documentHtml.replace('<script defer src="/assets/language-choice.js"></script>','').replace(meta,'').replace('<head>','<head>'+publicSections).replace('<meta name="robots" content="index,follow,max-image-preview:large">','<meta name="robots" content="noindex,nofollow">');
if (!privateDoc.includes('content="noindex,nofollow"')) throw Error('Missing portal robots directive');
fs.writeFileSync(path.join(root,'portal-app.html'),privateDoc);
// Old links from the static catalogue and Google results remain functional.
// Redirect private hashes and admin entry before React executes; public
// homepage never transitions into a private application in the same document.
const router = `<script>(function(){
  function route() {
    var key=location.hash.replace(/^#\\/?/,'').toLowerCase();
    var query=new URLSearchParams(location.search);
    var map={student:'/student',studentportal:'/student',agent:'/agent',agentportal:'/agent',registerasstudent:'/registerasstudent',registerstudent:'/registerasstudent',registerasagent:'/registerasagent',registeragent:'/registerasagent'};
    if(query.get('open')==='admin'){location.replace('/portal-app.html'+location.search+location.hash);return;}
    if(Object.prototype.hasOwnProperty.call(map,key)){location.replace(map[key]+location.search);return;}
    if(key==='about'||key==='why-malaysia'){location.replace(key==='about'?'/about-nextgenz-centre.html':'/why-malaysia.html');return;}
    if(key==='accommodation'){location.replace('/services/student-accommodation-malaysia/'+location.search);}
  }
  route();window.addEventListener('hashchange',route);
})();</script>`;
let home=documentHtml.replace('<html lang="en" class="scroll-smooth">','<html lang="en" class="scroll-smooth" data-ng-public-home>')
  .replace('<script>document.documentElement.classList.add(\'ng-boot\'); setTimeout(function(){document.documentElement.classList.remove(\'ng-boot\')},8000)</script>','')
const firebaseStart=home.indexOf('<!-- Firebase (Auth + Realtime Database) -->');
const translateStart=home.indexOf('<!-- Google Translate Script -->',firebaseStart);
if(firebaseStart<0||translateStart<firebaseStart)throw Error('Missing Firebase bootstrap block');
home=home.slice(0,firebaseStart)+home.slice(translateStart);
const origin='https://www.nextgenzcentre.space';
const {editions:editionConfig,homePath}=require('./edition-config.cjs');
const editions=[...Object.entries(editionConfig).map(([code,entry])=>[entry.tag,homePath(code)]),['x-default','/']];
const alternates=editions.map(([lang,route])=>'<link rel="alternate" hreflang="'+lang+'" href="'+origin+route+'">').join('\n');
home=home.replace('<script defer src="/assets/language-choice.js"></script>', '<link rel="stylesheet" href="/assets/edition-suggestion.css?v=1">\n<script defer src="/assets/language-choice.js?v=2"></script>').replace('<head>','<head>\n'+router+'\n').replace('</head>',alternates+'\n'+ad+'\n</head>');
if(!home.includes('data-ng-public-home>') || /<script[^>]+src=["'][^"']*firebase-(?:app|auth|database)-compat\.js/i.test(home) || !home.includes(ad) || /classList\.add\('ng-boot'\)/.test(home)) throw Error('Homepage isolation check failed');
fs.writeFileSync(path.join(root,'index.html'),configureHomeArtwork(home));
console.log('AdSense homepage enabled; portal document is ad-free and private Firebase SDKs are not loaded on the homepage.');
const sitemap = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const pages = new Set();
for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = new URL(match[1]);
  if (url.origin !== 'https://www.nextgenzcentre.space' || url.search || url.hash) continue;
  const p = decodeURIComponent(url.pathname);
  if (!/^\/(?:programmes|guides|services|ar|zh|fr|ms)\/|^\/(?:about-nextgenz-centre|why-malaysia)\.html$/.test(p)) continue;
  if (/(?:^|\/)(?:admin|studentportal|agentportal|registerasstudent|registerasagent|login|account|dashboard|checkout)(?:\/|\.html|$)/i.test(p)) continue;
  const relative = p.slice(1) + (p.endsWith('/') ? 'index.html' : '');
  if (!relative.endsWith('.html')) continue;
  const file = path.resolve(root, relative);
  if (!file.startsWith(root+path.sep)) throw Error('Invalid sitemap path');
  if (fs.existsSync(file)) pages.add(file);
}
let published=0, skipped=0;
for (const file of pages) {
  let html=fs.readFileSync(file,'utf8');
  // Never introduce ads into a private/shared dynamic app or login/form-only page.
  if (/id=["']app-source|firebase-auth|public-app\.js|<input[^>]+type=["']password/i.test(html)) { skipped++; continue; }
  if (!/<\/head>/i.test(html)) throw Error('Missing head: '+path.relative(root,file));
  if (!html.includes(meta)) html=html.replace(/<\/head>/i,meta+'\n</head>');
  if (!/adsbygoogle\.js/.test(html)) html=html.replace(/<\/head>/i,ad+'\n</head>');
  fs.writeFileSync(file,html);
  published++;
}
if (published<100) throw Error('Unexpectedly few public pages: '+published);
console.log('AdSense public HTML pages: '+(published+1)+'; private/shared pages skipped: '+skipped+'; Firebase compiled bundle verified.');
