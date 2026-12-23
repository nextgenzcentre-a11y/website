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
  ['guides/how-to-study-in-malaysia.html',l=>l+'/study-in-malaysia.html'],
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
