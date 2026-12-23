const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const origin = 'https://www.nextgenzcentre.space';
const stays = '/services/student-accommodation-malaysia/';
const booking = 'https://stay.naibnb.com/book/nextgenz-centr-bh3jec';
const crest = '/assets/brand/nextgenz-official-crest-fallback.png';
const {editions,homePath} = require('./edition-config.cjs');
const languageNames = Object.fromEntries(Object.entries(editions).map(([code,entry])=>[code,entry.name]));
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cataloguePath = (url, lang) => ['ar','zh'].includes(lang) && url.startsWith('/programmes/') && !/^\/programmes\/(?:ar|zh|find)\//.test(url) ? url.replace('/programmes/', '/programmes/'+lang+'/') : url;
function media(entry, lang, sizes, hero=false) {
  if (!entry) throw Error('Missing image metadata');
  const img = `<img src="${esc(entry.src)}" srcset="${esc(entry.srcset)}" sizes="${esc(sizes)}" width="${entry.width}" height="${entry.height}" alt="${esc(entry.alt[lang] || entry.alt.en || '')}" decoding="async" ${hero?'loading="eager" fetchpriority="high"':'loading="lazy"'}>`;
  return img;
}
function links(items) {
  return items.map(([text,href]) => `<a href="${esc(href)}">${esc(text)}</a>`).join('');
}
function header(lang,alternates,home=false){return require('./public-header.cjs').get(lang,alternates,home);}
const footerStyles='<link rel="stylesheet" href="/programmes/site-assets/site-footer.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">';
const headerStyles='<link rel="preload" href="/assets/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/nextgenz-shared-header.css?v=4">';
const navigationScript='<script src="/assets/public-navigation.js?v=20261209-guide-editions" defer></script>';
const publicStyles='<link rel="stylesheet" href="/assets/nextgenz-public.css?v=20261209-english-options">'+headerStyles;
function samePageLanguages($) {
 const list={};
 $('head link[hreflang]').each((_,n)=>{const lang=($(n).attr('hreflang')||'').split('-')[0].toLowerCase(); if(!languageNames[lang])return; const dest=new URL($(n).attr('href'),origin);if(dest.origin===origin) list[lang]=dest.pathname;});
 return list;
}
module.exports={root,origin,stays,booking,crest,languageNames,esc,homePath,cataloguePath,media,links,header,headerStyles,navigationScript,footerStyles,publicStyles,samePageLanguages};
