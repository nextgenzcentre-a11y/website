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
function heading(id, label, href, linkLabel) {
  return `<div class="nz-section-title"><h2 id="${id}">${esc(label)}</h2>${href?`<a class="nz-textlink" href="${href}">${esc(linkLabel)} <span aria-hidden="true" class="nz-arrow"></span></a>`:''}</div>`;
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
  const universities=Object.entries(universityNames).map(([code,name])=>`<li><a href="${course('/programmes/universities/'+code.toLowerCase()+'.html')}">${media((data.universities[code.toUpperCase()] || data.editorial.library),lang,'(max-width: 650px) 72vw, (max-width: 950px) 28vw, 240px')}<span>${esc(name)}</span></a></li>`).join('');
  const more=oldLinks.map(([label,url])=>`<a href="${esc(course(url))}">${esc(label)}</a>`).join('');
  const altHeads=Object.entries(supported).map(([l,href])=>`<link rel="alternate" hreflang="${l==='zh'?'zh-Hans':l}" href="${origin+href}">`).join('');
  const src=data.editorial.hero, small=src.mobile;
  const heroPic=`<picture>${small?`<source media="(max-width: 680px)" srcset="${esc(small.srcset||small.src)}" sizes="100vw" width="${small.width}" height="${small.height}">`:''}${media(src,lang,'(max-width: 1450px) 100vw, 1450px',true)}</picture>`;
  const main=`<main id="main" class="nz-home">
<section class="nz-home-hero" id="home">${heroPic}<div class="nz-home-copy"><h1>Study in <strong>Malaysia</strong></h1><p>Find your university, compare tuition and plan your move to Malaysia.</p><div class="nz-actions">${action('Explore programmes',course('/programmes/'))}${action('Find my course','/programmes/find/',true)}</div></div></section>
<section class="ng-study-plan" id="plan-your-studies" aria-labelledby="ng-study-plan-title">
  <div class="ng-study-plan-inner">
    <h2 id="ng-study-plan-title">Plan your studies in Malaysia</h2>
    <ol class="ng-study-plan-steps" role="list">
      <li><span class="ng-study-plan-step" aria-hidden="true">01</span><div><h3><a href="${course('/programmes/')}">Choose a course</a></h3><p>Compare programmes by subject, level and entry requirements.</p></div></li>
      <li><span class="ng-study-plan-step" aria-hidden="true">02</span><div><h3><a href="/guides/cost-of-studying-in-malaysia.html">Check costs and intakes</a></h3><p>Budget for tuition and living costs. Confirm the next intake with your university.</p></div></li>
      <li><span class="ng-study-plan-step" aria-hidden="true">03</span><div><h3><a href="${guide}">Prepare your documents</a></h3><p>Check the passport, academic records and English evidence required for your course.</p></div></li>
      <li><span class="ng-study-plan-step" aria-hidden="true">04</span><div><h3><a href="/guides/malaysia-student-visa-emgs-guide.html">Understand the student visa steps</a></h3><p>See what happens after your offer, from the student pass application to arrival.</p></div></li>
    </ol>
  </div>
</section>
<section class="nz-wrap nz-section" id="featured">${heading('featured-title','Featured university programmes',course('/programmes/'),'All programmes')}<div class="nz-features">${cards}</div></section>
<section class="nz-wrap nz-section" id="universities">${heading('universities-title','University directory',course('/programmes/')+'#ng-university-directory','Browse all universities')}<div class="nz-rail" role="region" aria-labelledby="universities-title" tabindex="0"><ul>${universities}</ul></div></section>
<section class="nz-wrap nz-section nz-story" id="student-life"><figure>${media(data.editorial.life,lang,'(max-width: 680px) 94vw, 490px')}</figure><div><h2>International student life</h2><p>Plan for your first weeks in Malaysia, from finding a place to live to budgeting for meals and campus travel.</p><a class="nz-textlink" href="/guides/first-weeks-accommodation-malaysia.html">Prepare for your arrival <span aria-hidden="true" class="nz-arrow"></span></a></div></section>
<section class="nz-wrap nz-strip" id="why-malaysia"><div><h2>Why study in Malaysia?</h2><p>Explore study pathways, living costs and the places you could call home.</p></div>${action('Explore Malaysia','/why-malaysia.html',true)}</section>
<section class="nz-wrap nz-section" id="services">${heading('services-title','Our services')}<div class="nz-service-list"><article class="nz-stay-service"><a href="${stays}"><img src="/assets/stays/rooms/regalia-residence.webp" width="1200" height="675" loading="lazy" decoding="async" alt=""><h3>Student accommodation</h3></a><p>Check current NextGenz partner rates for your dates. Cleaning fees and applicable taxes are separate.</p><div><a href="${stays}">Explore apartments</a><a href="${booking}">Choose dates and book</a></div></article>
<a href="${adm}"><h3>Free university placement</h3><p>Get help shortlisting courses and submitting your application.</p></a>
<a href="${course('/programmes/english-language-centres.html')}"><h3>English language centres</h3><p>Compare English courses and choose a study pathway.</p></a>
</div></section>
<section class="nz-wrap nz-section nz-story nz-stay" id="accommodation"><figure><img src="/assets/stays/rooms/agile-bukit-bintang.webp" width="1240" height="827" alt="Furnished apartment at Agile Bukit Bintang in Kuala Lumpur" loading="lazy" decoding="async"></figure><div><span class="nz-small">NextGenz Centre × NaiBnb</span><h2>Student and family accommodation in Malaysia</h2><p>Explore apartment photos, choose your dates and see your live partner rate. Cleaning fees and applicable taxes are separate.</p><div class="nz-actions">${action('Explore apartments',stays)}${action('Choose dates and book',booking,true)}</div></div></section>
<section class="nz-wrap nz-section nz-guidance" id="process">${heading('visa-title','Student visa and application guidance')}<div class="nz-guidance-links"><a href="${guide}">How to apply to study in Malaysia</a><a href="${visa}">Student visa and EMGS guide</a><a href="/guides/cost-of-studying-in-malaysia.html">Tuition and living costs</a></div><details><summary>More study guides and programme comparisons</summary><div>${more}</div></details><details id="faq"><summary>Frequently asked questions</summary>${source.faq.map(f=>`<details><summary>${esc(f.name)}</summary><p>${esc(f.acceptedAnswer.text)}</p></details>`).join('')}</details></section></main>`;
  // The existing footer starts with the site's consultation and Apply Now section.
  const seo=source.schema.replaceAll('"inLanguage":"en"','"inLanguage":'+JSON.stringify(lang));
  const doc=`<!doctype html><html lang="${lang==='zh'?'zh-Hans':lang}" dir="${lang==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(text.title)}</title><meta name="description" content="${esc(text.description)}"><meta property="og:title" content="${esc(text.title)}"><meta property="og:description" content="${esc(text.description)}"><meta property="og:site_name" content="NextGenz Centre"><meta property="og:type" content="website"><meta property="og:url" content="${origin+p}"><meta property="og:image" content="${origin+src.src}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0F1F38"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="icon" href="/favicon.png"><link rel="canonical" href="${origin+p}">${altHeads}<link rel="alternate" hreflang="x-default" href="${origin}/">${source.ads}${seo}${footerStyles}${publicStyles}<link rel="stylesheet" href="/assets/home-study-plan.css?v=1"><script src="/assets/public-navigation.js" defer></script></head><body class="nz-page"><a class="nz-skip" href="#main">Skip to content</a>${header(lang,supported)}${main}${footer}</body></html>`;
  return lang==='en'?doc:localize(doc,lang,p);
}
module.exports={homepage};
