const fs = require('node:fs');
const path = require('node:path');
const {root,origin,stays,booking,esc,homePath,cataloguePath,media,header,footerStyles,publicStyles,languageNames} = require('./public-theme.cjs');
const {localize} = require('./site-locales.cjs');
const {translateText} = require('./catalog-locales.cjs');
const universityNames = require('../../programmes/catalogue-search-details.json').universities;
const listingPaths = require('../../programmes/finder-links.json');
const featured = [['UM','Master of Business Administration (MBA)'],['UPM','Foundation Studies for Agricultural Science'],['APU','Foundation in Engineering']];
const destination = '/guides/how-to-study-in-malaysia.html';
const visa = '/guides/malaysia-student-visa-emgs-guide.html';
const placement='/services/free-university-placement-malaysia.html';
const text = {
  title:'Study in Malaysia for International Students | NextGenz Centre',
  description:'Compare university programmes in Malaysia, check tuition and admission requirements, and plan your student visa and accommodation with NextGenz Centre.'
};
function action(label,href,secondary=false) {
  return `<a class="nz-action${secondary?' nz-secondary':''}" href="${esc(href)}">${esc(label)}<span aria-hidden="true" class="nz-arrow"></span></a>`;
}
function heading(id, label, href, linkLabel, perch='') {
  return `<div class="nz-section-title"><h2 id="${id}"${perch}>${esc(label)}</h2>${href?`<a class="nz-textlink" href="${href}">${esc(linkLabel)} <span aria-hidden="true" class="nz-arrow"></span></a>`:''}</div>`;
}
function homepage(lang, data, footer, source, oldLinks) {
  const p = homePath(lang), supported=Object.fromEntries(Object.keys(languageNames).map(code=>[code,homePath(code)]));
  const course = url=>cataloguePath(url,lang);
  const guide = ['ar','zh'].includes(lang)?'/'+lang+'/study-in-malaysia.html':destination;
  const adm = lang==='en'?placement:'/'+lang+'/free-university-placement-malaysia.html';
  const cards=featured.map(([code,title])=>{
    const entry=data.universities[code], url=listingPaths[code][title];
    if(!url)throw Error('Programme link not found '+code+': '+title);
    return `<a class="nz-feature-card" href="${course(url)}">${media(entry,lang,'(max-width: 650px) 88vw, (max-width: 1190px) 31vw, 375px')}<div><span class="nz-small">${esc(universityNames[code])}</span><h3>${esc(['ar','zh'].includes(lang)?translateText(title,lang):title)}</h3><span class="nz-round-arrow" aria-hidden="true"></span></div></a>`;
  }).join('');
  const universities=Object.entries(universityNames).map(([code,name])=>`<li><a href="${course('/programmes/universities/'+code.toLowerCase()+'.html')}">${media(data.universities[code.toUpperCase()],lang,'(max-width: 650px) 72vw, (max-width: 950px) 28vw, 240px')}<span>${esc(name)}</span></a></li>`).join('');
  const more=oldLinks.map(([label,url])=>`<a href="${esc(course(url))}">${esc(label)}</a>`).join('');
  const altHeads=Object.entries(supported).map(([l,href])=>`<link rel="alternate" hreflang="${l==='zh'?'zh-Hans':l}" href="${origin+href}">`).join('');
  const src=data.editorial.hero, small=src.mobile;
  const heroPic=`<picture>${small?`<source media="(max-width: 680px)" srcset="${esc(small.srcset||small.src)}" sizes="100vw" width="${small.width}" height="${small.height}">`:''}${media(src,lang,'(max-width: 1450px) 100vw, 1450px',true)}</picture>`;
  const nexoToggle=lang==='en'?`<button id="public-nexo-switch" class="nexo-switch nexo-switch--on-dark" type="button" aria-pressed="true" hidden>Nexo mascot</button>`:'';
  const nexoAssets=lang==='en'?`<link rel="stylesheet" href="/assets/nexo/nexo.css"><script type="module" src="/assets/nexo/nexo-public.js"></script>`:'';
  const nexoOverlay=lang==='en'?`<div id="public-nexo-mascot" class="nexo-mascot" aria-hidden="true" hidden>
      <svg class="nexo-shape" viewBox="0 0 100 82" focusable="false">
        <path fill="#0F1F38" stroke="#C5A059" stroke-width="1.4" d="M46 46c-12 1-25 8-32 16 8 2 16 1 23-1-5 4-7 7-8 11 14-1 29-9 36-21z"/>
        <path fill="#0F1F38" d="M40 54c-2-12 8-23 21-22 12 0 17 10 12 20-4 10-17 14-27 11-4-2-6-5-6-9z"/>
        <g class="nexo-head"><image href="/assets/nexo/nexo.webp" x="30" y="-7" width="74" height="74"/></g>
        <g class="nexo-flap">
          <path fill="#0F1F38" stroke="#C5A059" stroke-width="1.5" stroke-linejoin="round" d="M57 48c-11-14-20-20-38-22 2 6 6 11 10 15l-8-2c3 7 9 12 16 15l-7 1c9 8 21 10 30 2z"/>
          <path fill="none" stroke="#C5A059" stroke-width="1.5" stroke-linecap="round" d="M31 36c8 2 17 9 21 15"/>
        </g>
      </svg>
    </div>`:'';
  const perch=lang==='en'?' data-perch':'';
  const main=`<main id="main" class="nz-home">
<section class="nz-home-hero" id="home">${heroPic}<div class="nz-home-copy"><h1${perch}>Study in <strong>Malaysia</strong></h1><p>Find your university, compare tuition and plan your move to Malaysia.</p><div class="nz-actions">${action('Explore programmes',course('/programmes/'))}${action('Find my course','/programmes/find/',true)}${nexoToggle}</div></div></section>
<section class="nz-wrap nz-section" id="featured">${heading('featured-title','Featured university programmes',course('/programmes/'),'All programmes',perch)}<div class="nz-features">${cards}</div></section>
<section class="nz-wrap nz-section" id="universities">${heading('universities-title','University directory',course('/programmes/')+'#ng-university-directory','Browse all universities',perch)}<div class="nz-rail" role="region" aria-labelledby="universities-title" tabindex="0"><ul>${universities}</ul></div></section>
<section class="nz-wrap nz-section nz-story" id="student-life"><figure>${media(data.editorial.life,lang,'(max-width: 680px) 94vw, 490px')}</figure><div><h2${perch}>International student life</h2><p>Plan for your first weeks in Malaysia, from finding a place to live to budgeting for meals and campus travel.</p><a class="nz-textlink" href="/guides/first-weeks-accommodation-malaysia.html">Prepare for your arrival <span aria-hidden="true" class="nz-arrow"></span></a></div></section>
<section class="nz-wrap nz-strip" id="why-malaysia"><div><h2${perch}>Why study in Malaysia?</h2><p>Explore study pathways, living costs and the places you could call home.</p></div>${action('Explore Malaysia','/why-malaysia.html',true)}</section>
<section class="nz-wrap nz-section" id="services">${heading('services-title','Our services')}<div class="nz-service-list"><article class="nz-stay-service"><a href="${stays}"><img src="/assets/stays/rooms/regalia-residence.webp" width="1200" height="675" loading="lazy" decoding="async" alt=""><h3>Student accommodation</h3></a><p>Book through NextGenz and save 30% on each night’s room rate during the current NaiBnb promotion.</p><div><a href="${stays}">Explore apartments</a><a href="${booking}">Choose dates and book</a></div></article>
<a href="${adm}"><h3>Free university placement</h3><p>Get help shortlisting courses and submitting your application.</p></a>
<a href="${course('/programmes/english-language-centres.html')}"><h3>English language centres</h3><p>Compare English courses and choose a study pathway.</p></a>
</div></section>
<section class="nz-wrap nz-section nz-story nz-stay" id="accommodation"><figure><img src="/assets/stays/rooms/agile-bukit-bintang.webp" width="1240" height="827" alt="Furnished apartment at Agile Bukit Bintang in Kuala Lumpur" loading="lazy" decoding="async"></figure><div><span class="nz-small">NextGenz Centre × NaiBnb</span><h2${perch}>Student and family accommodation in Malaysia</h2><p>Explore apartment photos, choose your dates and see your live partner rate. The 30% offer applies to the nightly room rate before fees and taxes.</p><div class="nz-actions">${action('Explore apartments',stays)}${action('Choose dates and book',booking,true)}</div></div></section>
<section class="nz-wrap nz-section nz-guidance" id="process">${heading('visa-title','Student visa and application guidance')}<div class="nz-guidance-links"><a href="${guide}">How to apply to study in Malaysia</a><a href="${visa}">Student visa and EMGS guide</a><a href="/guides/cost-of-studying-in-malaysia.html">Tuition and living costs</a></div><details><summary>More study guides and programme comparisons</summary><div>${more}</div></details><details id="faq"><summary>Frequently asked questions</summary>${source.faq.map(f=>`<details><summary>${esc(f.name)}</summary><p>${esc(f.acceptedAnswer.text)}</p></details>`).join('')}</details></section></main>`;
  // The existing footer starts with the site's consultation and Apply Now section.
  const seo=source.schema.replaceAll('"inLanguage":"en"','"inLanguage":'+JSON.stringify(lang));
  const doc=`<!doctype html><html lang="${lang==='zh'?'zh-Hans':lang}" dir="${lang==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(text.title)}</title><meta name="description" content="${esc(text.description)}"><meta property="og:title" content="${esc(text.title)}"><meta property="og:description" content="${esc(text.description)}"><meta property="og:site_name" content="NextGenz Centre"><meta property="og:type" content="website"><meta property="og:url" content="${origin+p}"><meta property="og:image" content="${origin+src.src}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0F1F38"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="icon" href="/favicon.png"><link rel="canonical" href="${origin+p}">${altHeads}<link rel="alternate" hreflang="x-default" href="${origin}/">${source.ads}${seo}${footerStyles}${publicStyles}${nexoAssets}<script src="/assets/public-navigation.js" defer></script></head><body class="nz-page"><a class="nz-skip" href="#main">Skip to content</a>${header(lang,supported)}${main}${footer}${nexoOverlay}</body></html>`;
  return lang==='en'?doc:localize(doc,lang,p);
}
module.exports={homepage};
