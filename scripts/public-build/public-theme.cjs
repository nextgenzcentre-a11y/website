const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const origin = 'https://www.nextgenzcentre.space';
const stays = '/services/student-accommodation-malaysia/';
const booking = 'https://stay.naibnb.com/book/nextgenz-centr-bh3jec';
const crest = '/assets/brand/nextgenz-official-crest-fallback.png';
const languageNames = {en:'English', ar:'العربية', zh:'简体中文', fr:'Français', ms:'Bahasa Melayu'};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const homePath = lang => lang === 'en' ? '/' : '/' + lang + '/';
const cataloguePath = (url, lang) => ['ar','zh'].includes(lang) && url.startsWith('/programmes/') && !/^\/programmes\/(?:ar|zh|find)\//.test(url) ? url.replace('/programmes/', '/programmes/'+lang+'/') : url;
function media(entry, lang, sizes, hero=false) {
  if (!entry) throw Error('Missing image metadata');
  const img = `<img src="${esc(entry.src)}" srcset="${esc(entry.srcset)}" sizes="${esc(sizes)}" width="${entry.width}" height="${entry.height}" alt="${esc(entry.alt[lang])}" decoding="async" ${hero?'loading="eager" fetchpriority="high"':'loading="lazy"'}>`;
  return img;
}
function links(items) {
  return items.map(([text,href]) => `<a href="${esc(href)}">${esc(text)}</a>`).join('');
}
function header(lang, alternates) {
  const home=homePath(lang), nav=[
    ['Universities',home+'#universities'],['Why Malaysia','/why-malaysia.html'],['About Us','/about-nextgenz-centre.html'],
    ['Services',home+'#services'],['Accommodation',stays],['Portals','/portal-app.html#portals'],
    ['How it works',home+'#process'],['Agents','/portal-app.html#agents'],['Journal','/guides/'],['FAQ',home+'#faq']
  ];
  const langItems=Object.entries(alternates).filter(([code])=>languageNames[code]).map(([code,href])=>
    `<a lang="${code==='zh'?'zh-Hans':code}" hreflang="${code==='zh'?'zh-Hans':code}" dir="${code==='ar'?'rtl':'ltr'}" href="${esc(href)}"${code===lang?' aria-current="page"':''}>${languageNames[code]}</a>`).join('');
  const englishDirectory=cataloguePath('/programmes/english-language-centres.html',lang);
  const campEdition=lang==='ar'||lang==='zh'?lang+'/':'';
  const englishOptions=[
    ['Improve your English',englishDirectory+'#improve-english'],
    ['IELTS Preparation',englishDirectory+'#ielts-preparation'],
    ['Winter Camp','/guides/'+campEdition+'winter-camp-malaysia/'],
    ['Summer Camp','/guides/summer-camp-malaysia/']
  ];
  return `<header class="nz-header" data-site-header><div class="nz-nav-inner">
<a class="nz-logo" href="${home}" aria-label="NextGenz Centre home"><img src="${crest}" alt="" width="42" height="42"><span dir="ltr">NEXTGENZ <b>CENTRE</b></span></a>
<nav class="nz-primary" aria-label="Main navigation">${links([nav[0]])}<span class="nz-primary-secondary">${links([nav[1],nav[2]])}</span>${links([nav[3],nav[4]])}<details class="nz-english"><summary>English programmes</summary><div>${links(englishOptions)}</div></details></nav>
<div class="nz-tools">${Object.keys(alternates).length>1?`<details class="nz-choose"><summary aria-label="Choose language"><span class="nz-lang-full">${languageNames[lang]}</span><span class="nz-lang-short" aria-hidden="true">${lang.toUpperCase()}</span><span aria-hidden="true">⌄</span></summary><div>${langItems}</div></details>`:''}
<a class="nz-action nz-nav-apply" href="/registerasstudent">Apply Now</a>
<details class="nz-menu"><summary aria-label="Open website menu"><i aria-hidden="true"></i><span>Menu</span></summary><nav aria-label="All navigation">${links(nav)}<div class="nz-menu-english" role="group" aria-label="English programmes"><span>English programmes</span><div>${links(englishOptions)}</div></div><a href="${cataloguePath('/programmes/',lang)}">Browse programmes</a><a href="https://wa.me/601167701210">Free Advisory</a><a href="/student">Student Login</a><a href="/agent">Agent Login</a></nav></details></div></div></header>`;
}
const footerStyles='<link rel="stylesheet" href="/programmes/site-assets/site-footer.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">';
const publicStyles='<link rel="stylesheet" href="/assets/nextgenz-public.css?v=20261209-english-options">';
function samePageLanguages($) {
 const list={};
 $('head link[hreflang]').each((_,n)=>{const lang=($(n).attr('hreflang')||'').split('-')[0].toLowerCase(); if(!languageNames[lang])return; const dest=new URL($(n).attr('href'),origin);if(dest.origin===origin) list[lang]=dest.pathname;});
 return list;
}
module.exports={root,origin,stays,booking,crest,languageNames,esc,homePath,cataloguePath,media,links,header,footerStyles,publicStyles,samePageLanguages};
