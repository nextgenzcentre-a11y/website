// Apply the shared public components after the catalogue, stays and portal/public split are built.
const fs=require('node:fs'), path=require('node:path'), {load}=require('cheerio');
const {root,origin,esc,header,headerStyles,navigationScript,footerStyles,publicStyles,samePageLanguages,media,homePath,stays:stayHub} = require('./public-theme.cjs');
const { fullBleedHero } = require('./full-bleed-hero.cjs');
const {homepage} = require('./public-home.cjs');
const {renderPromo}=require('./home-promo.cjs');
const {sharedHome} = require('./shared-home-locales.cjs');
const {coursePage} = require('./public-course.cjs');
const {historicalCourse,markHistoricalLinks,markHistoricalFinder} = require('./historical-course.cjs');
const {localizeHtml,writeSearchIndexes} = require('./catalog-locales.cjs');
const {localize,label} = require('./site-locales.cjs');
const assets = require('../../assets/nextgenz-v8/media.json');
const listings = require('../../programmes/finder-links.json');

function catalogueHero(route) {
  if (/mechanical|robotics|mechatronic|foundation-engineering/.test(route)) return assets.universities.UTEM;
  if (/electrical|renewable|energy/.test(route)) return assets.universities.UNITEN;
  if (/civil-|architecture|infrastructure/.test(route)) return assets.universities.IUKL;
  if (/nursing|medicine|dentistry|pharmacy|health-science/.test(route)) return assets.universities.IMU;
  if (/software|computer|information-technology|data-science/.test(route)) return assets.universities.APU;
  if (/accounting|business|finance|mba-/.test(route)) return assets.universities.UNIRAZAK;
  if (/science/.test(route)) return assets.universities.USIM;
  return route === '/programmes/' ? assets.editorial.life : assets.editorial.library;
}

writeSearchIndexes(root);
const records = new Map();
for(const [code,titles] of Object.entries(listings)){
  for(const [title,url] of Object.entries(titles))records.set(url,{code,title});
}
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const write=(f,v)=>fs.writeFileSync(path.join(root,f),v);
const fileFor=url=>url.replace(/^\//,'')+(url.endsWith('/')?'index.html':'');
const {editions,asianEditions,homeAlternates}=require('./edition-config.cjs');
const {writeAsianPlacements}=require('./asia-placement.cjs');
const allLangs=Object.keys(editions);
const {writeWinterCampLocales,campLocales,sourceName,sourcePath,cleanPath,homeLabel}=require('./winter-camp-locales.cjs');
writeWinterCampLocales();
writeAsianPlacements();
const rawFooter=read('programmes/site-assets/footer.fragment').replace('<footer ', '<span id="contact" aria-hidden="true"></span><footer ');
const footerFor = lang=>rawFooter;
const getHtml = file => load(read(file));
const sitemapFile='sitemap.xml';
let landingDocument=read('index.html');
// Add a genuine crawlable shop link to the existing English landing navigation.
const shopNavAnchor='<a href="/services/student-accommodation-malaysia/">Student accommodation</a>';
if(!landingDocument.includes(shopNavAnchor))throw Error('Missing home accommodation navigation anchor');
landingDocument=landingDocument.replace(shopNavAnchor,shopNavAnchor+'<a href="/shop/">Nexora student essentials shop</a>');
const homeSource=load(landingDocument);
const source={schema:'',ads:homeSource('meta[name="google-adsense-account"],script[src*="adsbygoogle.js"]').toString(),faq:[]};
for(const tag of homeSource('script[type="application/ld+json"]').toArray()){
  const graph=JSON.parse(homeSource(tag).html());
  if(graph['@type']==='FAQPage'){
    const updates={
      'How long does the EMGS student visa process take?':'Processing times vary by application. We help you check your documents and follow the status shown by EMGS.',
      'Do you guarantee university admission?':'The university makes the admission decision after reviewing your qualifications and supporting documents. We help you compare your profile with the published entry requirements.',
      'Can I study in Malaysia for free?':'Our placement advice is free. Budget separately for tuition, living costs and any university, visa or other third-party charges.'
    };
    for(const q of graph.mainEntity){if(updates[q.name])q.acceptedAnswer.text=updates[q.name];}
    source.faq=graph.mainEntity;
    const original=homeSource(tag).html();
    landingDocument=landingDocument.replace(original,()=>JSON.stringify(graph).replace(/</g,'\\u003c'));
  }
  source.schema+='<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script>';
}
const oldLinks=new Map();
homeSource('.ng-crawl-first main a[href]').each((_,n)=>{const url=homeSource(n).attr('href');if(url.startsWith('/') && !url.includes('?') && !oldLinks.has(url))oldLinks.set(url,homeSource(n).text().trim());});
let sitemap=read(sitemapFile);
// Editorial guide language editions. Wire the picker before rendering the shared
// header, without changing the English body or sending users to unrelated pages.
for(const name of ['english-courses-in-malaysia.html','summer-winter-camps-malaysia.html']){
  const routes=name===sourceName
    ? {'en-LK':'/guides/winter-camp-malaysia-from-sri-lanka.html',...Object.fromEntries(campLocales.map(code=>[editions[code].tag,sourcePath(code)]))}
    : {en:'/guides/'+name,ar:'/guides/ar/'+name,'zh-Hans':'/guides/zh/'+name};
  const defaultRoute=routes.en;
  const cluster={...routes,'x-default':defaultRoute};
  const headers=Object.entries(cluster).map(([lang,url])=>'<link rel="alternate" hreflang="'+lang+'" href="'+origin+url+'">').join('');
  const sitemapLinks=Object.entries(cluster).map(([lang,url])=>'<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+origin+url+'" />').join('');
  if(!/xmlns:xhtml=/.test(sitemap))sitemap=sitemap.replace(/<urlset\b/,'<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml"');
  for(const route of Object.values(routes)){
    const file=fileFor(route), text=read(file);
    const end=text.indexOf('</head>');
    if(end<0||!text.slice(0,end).includes('rel="canonical" href="'+origin+route+'"'))throw Error('Unexpected guide canonical '+route);
    write(file,text.slice(0,end).replace(/<link\b[^>]*\bhreflang=[^>]*>/gi,'')+headers+text.slice(end));
    const loc='<loc>'+origin+route+'</loc>';
    if(sitemap.includes(loc)){
      sitemap=sitemap.replace(/<url>[\s\S]*?<\/url>/g,entry=>entry.includes(loc)?entry.replace(/<xhtml:link\b[^>]*\/>/g,'').replace('</url>',sitemapLinks+'</url>'):entry);
    }else{
      sitemap=sitemap.replace('</urlset>','<url>'+loc+sitemapLinks+'</url>\n</urlset>');
    }
  }
}
const sitemapPaths=new Set([...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
function putHeaderOnHome(document,lang){
  const $=load(document);
  // Public navigation loads the widget only after an explicit machine translation choice.
  $('script[src^="https://translate.google.com/translate_a/"]').remove();
  const root=$('#root');
  if(root.length!==1)throw Error('Missing homepage mount '+lang);
  // Keep the original public discoverability links without a second visible site header.
  const fallback=root.find('.ng-crawl-first>.nav-first');
  if(fallback.length){
    root.find('.ng-crawl-first main').append('<section class="detail-first" aria-label="Study links">'+fallback.find('nav').toString()+'</section>');
    fallback.remove();
  }
  root.find('[data-site-header]').remove();
  const promo=renderPromo(lang);
  if(promo){
    const hero=root.find('.hero-first,.nz-home-hero').first();
    if(hero.length!==1)throw Error('Missing homepage hero for promotional enquiry cards '+lang);
    hero.after(promo);
    $('head').append('<link rel="stylesheet" href="/assets/home-promo.css?v=1">');
  }
  const routes=Object.fromEntries(allLangs.map(code=>[code,homePath(code)]));
  const publicHeader=header(lang,routes,true);
  root.before(lang==='en'?publicHeader:localize(publicHeader,lang,''));
  $('head').append(headerStyles+navigationScript);
  if(homeLabel[lang]){
    const link='<a class="ng-home-winter-entry" href="'+cleanPath(lang)+'" lang="'+editions[lang].tag+'">'+esc(homeLabel[lang])+'</a>';
    $('head').append('<link rel="stylesheet" href="/assets/winter-camp/discovery.css?v=1">');
    // Keep the crawlable camp link outside the React mount so it also survives hydration.
    root.after('<aside class="ng-home-winter-callout">'+link+'</aside>');
  }
  return $.html();
}
for(const lang of allLangs){
  const p=homePath(lang);
  // prepare-ads owns the original English landing app, including its programme matcher.
  if(lang==='en')write(fileFor(p),putHeaderOnHome(landingDocument,lang));
  else {
    fs.mkdirSync(path.dirname(path.join(root,fileFor(p))),{recursive:true});
    write(fileFor(p),putHeaderOnHome(sharedHome(landingDocument,homepage(lang,assets,footerFor(lang),source,[...oldLinks].map(([url,name])=>[name,url])),lang,sitemapPaths),lang));
  }
  if(!sitemapPaths.has(p)){sitemap=sitemap.replace('</urlset>', '<url><loc>'+origin+p+'</loc></url>\n</urlset>');sitemapPaths.add(p);}
}
// Ship trustworthy reciprocal alternates for homepage editions only. English
// catalogue and portal destinations are not falsely listed as translations.
const homeSitemapLinks=Object.entries({...homeAlternates,'x-default':'/'}).map(([code,url])=>
  '<xhtml:link rel="alternate" hreflang="'+(editions[code]?.tag||code)+'" href="'+origin+url+'" />').join('');
for (const home of Object.values(homeAlternates)) {
  const loc='<loc>'+origin+home+'</loc>';
  sitemap=sitemap.replace(/<url>[^]*?<\/url>/g,item=>item.includes(loc)
    ?item.replace(/<xhtml:link\b[^>]*\/>/g,'').replace('</url>',homeSitemapLinks+'</url>'):item);
}
for(const code of asianEditions){
  const route='/'+code+'/free-university-placement-malaysia.html';
  if(!sitemapPaths.has(route)){
    sitemap=sitemap.replace('</urlset>', '<url><loc>'+origin+route+'</loc></url>\n</urlset>');
    sitemapPaths.add(route);
  }
}
write(sitemapFile,sitemap);
const pages=new Set([...sitemapPaths,'/privacy-policy.html']);
for(const folder of ['programmes','guides','services',...allLangs.filter(code=>code!=='en')]){
  for(const f of fs.readdirSync(path.join(root,folder),{recursive:true})){
    if(f.endsWith('.html'))pages.add('/'+(folder+'/'+f).replace(/index\.html$/,''));
  }
}
const stats={documents:allLangs.length,courses:0,universities:0,stays:0,other:0,fullBleed:0};
const rootUrls=new Set(allLangs.map(homePath));
for(const url of pages){
  if(rootUrls.has(url))continue;
  const file=fileFor(url);
  if(!fs.existsSync(path.join(root,file)))throw Error('Unresolved public route '+url);
  const $=getHtml(file);
  let lang=($('html').attr('lang')||'en').split('-')[0];
  if(!allLangs.includes(lang))lang='en';
  const catalogue=url.startsWith('/programmes/'), english=url.replace(/^\/programmes\/(?:ar|zh)\//,'/programmes/');
  const course=records.get(english);
  const uni=english.match(/^\/programmes\/universities\/([\w-]+)\.html$/);
  const stays=url===stayHub||url.startsWith('/services/stays/');
  const alternatives=samePageLanguages($);
  const foot=$('#ng-site-footer').first(), main=$('main').first();
  if(!main.length)throw Error('Missing public main '+url);
  // Keep credits with each property or room; place the site footer after them.
  if(stays){const credits=$('footer .credits');if(credits.length)main.append('<div class="wrap credits-shell">'+credits.toString()+'</div>');}
  $('header').first().replaceWith(header(lang,alternatives));
  if(foot.length)foot.replaceWith(footerFor(lang));else if($('footer').length)$('footer').first().replaceWith(footerFor(lang));else $('body').append(footerFor(lang));
  if(!$('[data-site-header]').length)$('body').prepend(header(lang,alternatives));
  if(!main.attr('id')) main.attr('id','main');
  if(!$('body>a[href="#main"]').length)$('body').prepend('<a class="nz-skip" href="#main">'+esc(label('Skip to content',lang))+'</a>');
  $('body').addClass('nz-page '+(stays?'nz-stays':(course?'nz-programme':'nz-legacy'))+(uni?' nz-uni':''));
  if(course){
    coursePage($,url,lang,assets.universities[course.code.toUpperCase()] || assets.editorial.library,course);
    historicalCourse($,main,english,lang);
    $('head link[rel="stylesheet"]').filter((_,n)=>/\/(?:guides\/style|programmes\/catalog|assets\/public-interactions)\.css/.test($(n).attr('href')||'')).remove();
    $('head script[src*="nextgenz-motion"]').remove();
    stats.courses++;
  }else if(uni){
    const entry=assets.universities[uni[1].toUpperCase()] || assets.editorial.library;
    const panel=$('main .ng-hero-media').first();
    if(!entry||!panel.length)throw Error('Missing university/code '+url);
    panel.html(media(entry,lang,'(max-width: 710px) 94vw, (max-width: 1200px) 45vw, 525px',true));
    stats.universities++;
  }else if(stays){stats.stays++;}else{stats.other++;}
  const splitHero=main.children('.hero').filter((_,n)=>$(n).children('.ng-hero-media').length).first();
  if(!course && !stays && splitHero.length){
    $('body').addClass('nz-split');
    splitHero.removeClass('ng-public-image-hd ng-university-hd');
    const panel=splitHero.children('.ng-hero-media').first();
    if(catalogue && !uni) panel.html(media(catalogueHero(english),lang,'(max-width: 710px) calc(100vw - 2rem), (max-width: 1200px) 47vw, 554px',true));
    else panel.find('img[srcset]').attr('sizes','(max-width: 710px) calc(100vw - 2rem), (max-width: 1200px) 47vw, 554px');
  }
  if(url==='/programmes/find/')markHistoricalFinder($);
  if(catalogue && !course){
    markHistoricalLinks($,main,lang);
    const directory=main.find('a.tile[href*="/universities/"]');
    directory.each((_,a)=>{
      const link=$(a), code=link.attr('href').match(/\/universities\/([^/]+)\.html$/)?.[1].toUpperCase(), entry=assets.universities[code] || assets.editorial.library, panel=link.find('.ng-card-photo');
      if(!entry||!panel.length)return;
      const grid=link.parent();if(!$('#ng-university-directory').length)grid.attr('id','ng-university-directory');
      panel.attr('data-university-media','').removeAttr('style').html(media(entry,lang,'(max-width: 650px) 94vw, 320px'));
    });
    if(english==='/programmes/' && !$('#ng-university-directory').length){
      const first=main.find('a[href*="/universities/"]').first();
      if(first.length) first.parent().attr('id','ng-university-directory');else main.attr('id','ng-university-directory');
    }
    // Replace duplicated decorative picture links with actual named links.
    main.find('.ng-related-media').each((_,el)=>{const nav=$(el);nav.find('img').remove();nav.attr('class','nz-card-links');});
  }
  if(url==='/why-malaysia.html'){
    const editorial=main.find('img[src*="vibrant_university_campus_walkway"]').first();if(editorial.length)editorial.replaceWith(media(assets.editorial.library,lang,'(max-width: 700px) 94vw, 540px'));
  }
  if($('head link[href*="site-footer.css"]').length===0)$('head').append(footerStyles);
  $('head link[href*="site-footer.css"]').attr('href','/programmes/site-assets/site-footer.css?v=20261214-footer');
  $('head').append(publicStyles+navigationScript);
  if(!course && !stays){
    let brandedHero=main.children('.hero,.ng-dir-cover,.ep-hero,.ng-why-hero').first();
    if(!brandedHero.length)brandedHero=main.find('.wc-hero,.sc-hero').first();
    if(brandedHero.length && brandedHero.find('h1').length){
      brandedHero.attr('data-ng-public-hero','');
      $('head').append('<link rel="stylesheet" href="/assets/nextgenz-inner-hero.css?v=20261209-1">');
    }
  }
  if(fullBleedHero($,main,url)) stats.fullBleed++;
  let output=$.html();
  if(catalogue && lang!=='en'){
    output=localizeHtml(output,lang);
  }
  if(lang!=='en')output=localize(output,lang,url);
  write(file,output);stats.documents++;
}
if(stats.courses!==records.size*3||stats.universities!==Object.keys(listings).length*3||stats.stays!==113)throw Error('Unexpected public template coverage '+JSON.stringify(stats));
// Keep storefront content out of education transformations; share only the public shell.
const shopCanonical=origin+'/shop/';
let finalSitemap=read(sitemapFile);
if(!finalSitemap.includes('<loc>'+shopCanonical+'</loc>')){
 if(!finalSitemap.includes('</urlset>'))throw Error('Invalid public sitemap');
 finalSitemap=finalSitemap.replace('</urlset>','<url><loc>'+shopCanonical+'</loc></url>\n</urlset>');
 write(sitemapFile,finalSitemap);
}
if(!read('shop/index.html').includes('href="'+shopCanonical+'"'))throw Error('Shop canonical missing');
require('./public-storefront-shell.cjs').storefrontShell(footerFor('en'));
console.log('Public components: '+JSON.stringify(stats));
