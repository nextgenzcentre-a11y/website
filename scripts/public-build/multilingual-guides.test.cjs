'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {load}=require('cheerio');
const assert=require('node:assert/strict');
const {editions}=require('./edition-config.cjs');
const root=path.resolve(__dirname,'../..');
function read(file){
  return load(fs.readFileSync(path.join(root,file),'utf8'));
}
const groups=[
  ['services/free-university-placement-malaysia.html',l=>l+'/free-university-placement-malaysia.html',Object.keys(editions).filter(l=>l!=='en')],
  ['guides/how-to-study-in-malaysia.html',l=>l+'/study-in-malaysia.html',Object.keys(editions).filter(l=>l!=='en')],
  ['guides/summer-camp-malaysia/index.html',l=>'guides/'+l+'/summer-camp-malaysia/index.html',Object.keys(editions).filter(l=>l!=='en')],
  ['guides/english-courses-in-malaysia/index.html',l=>'guides/'+l+'/english-courses-in-malaysia/index.html'],
  ...['english-language-centres.html','subjects/bachelor-law-malaysia.html','courses/um/bachelor-of-pharmacy-e05de2.html','index.html','subjects/index.html','levels/bachelor.html','subjects/bachelor-pharmacy-malaysia.html','universities/um.html'].map(f=>['programmes/'+f,l=>'programmes/'+l+'/'+f])
];
for(const [file,route,langs=['ar','zh']] of groups){
  const en=read(file);
  for(const lang of langs){
    const target=route(lang), $=read(target);
    for(const selector of ['section','article','img','picture','h2','h3','table','details','form','button','.ng-search-context','.ps-scenes','[data-ng-action=apply]']){
      assert.equal($('main '+selector).length,en('main '+selector).length,target+' '+selector);
    }
    const canonical=new URL($('link[rel=canonical]').attr('href'));
    assert.equal(canonical.pathname,'/'+target.replace(/index[.]html$/,''),target);
    assert.equal($('html').attr('lang').split('-')[0],lang,target);
    $('main .ps-scenes a,main .ng-search-context a').each((_,node)=>{
      const url=new URL($(node).attr('href'),canonical);
      const dest=url.pathname+(url.pathname.endsWith('/')?'index.html':'');
      assert(fs.existsSync(path.join(root,dest)),target+' '+dest);
      if(url.hash)assert(read(dest)(url.hash).length,target+' '+url.href);
    });
  }
}
console.log('Multilingual guide, placement and programme checks passed');

// Each translated document and sitemap entry must advertise the same set.
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const records=new Map(Array.from(sitemap.matchAll(/<url><loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g),m=>[m[1],m[2]]));
for(const [file,route,langs] of groups.slice(0,3)){
  const paths=[file,...langs.map(route)];
  const urls=paths.map(p=>'https://www.nextgenzcentre.space/'+p.replace(/index\.html$/,''));
  const titles=new Set();
  for(const [i,page] of paths.entries()){
    const $=read(page), url=urls[i], record=records.get(url);
    assert(record,'Missing sitemap entry '+url);
    titles.add($('title').first().text().trim());
    assert($('meta[name=description]').attr('content')?.trim(),page);
    for(const [j,l] of ['en',...langs,'x-default'].entries()){
      const tag=editions[l]?.tag||l, target=urls[j]||urls[0];
      assert.equal($('link[rel=alternate][hreflang="'+tag+'"]').attr('href'),target,page);
      assert(record.includes('hreflang="'+tag+'" href="'+target+'"'),page+' '+tag);
    }
  }
  assert.equal(titles.size,paths.length,file+' localized titles');
}
const {language}=require('./public-header.cjs');
const partial=load(language('en',{en:'/programmes/',ar:'/programmes/ar/',zh:'/programmes/zh/'}));
assert.equal(partial('a[hreflang]').length,3);
assert.equal(partial('[data-translate-page=kk]').length,1);
assert.equal(partial('a[href="/kk/"][hreflang]').length,0);
console.log('Reciprocal language links, titles, fallback menus and sitemap passed');
