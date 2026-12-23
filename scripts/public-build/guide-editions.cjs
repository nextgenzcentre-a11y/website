'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {load}=require('cheerio');
const {editions}=require('./edition-config.cjs');
const {language}=require('./public-header.cjs');
const {label}=require('./site-locales.cjs');
const summer=require('./summer.json');
const study=require('./admissions-messages.json').study;
const root=path.resolve(__dirname,'../..');
const origin='https://www.nextgenzcentre.space';
const file=url=>path.join(root,url,url.endsWith('/')?'index.html':'');
const read=url=>load(fs.readFileSync(file(url),'utf8'));
const languages=Object.keys(editions);
const group=(en,route)=>Object.fromEntries(languages.map(l=>[l,l==='en'?en:route(l)]));
const placement=group('/services/free-university-placement-malaysia.html',l=>'/'+l+'/free-university-placement-malaysia.html');
const admissions=group('/guides/how-to-study-in-malaysia.html',l=>'/'+l+'/study-in-malaysia.html');
const camp=group('/guides/summer-camp-malaysia/',l=>'/guides/'+l+'/summer-camp-malaysia/');
const records=new Map();

function translateCamp($,lang){
  const shell=read(placement[lang]), copy=summer[lang];
  for(const selector of ['header[data-site-header]','#ng-site-footer','.nz-skip']){
    $(selector).replaceWith(shell(selector).toString());
  }
  const translate=key=>{
    if(['','/','·','NextGenz Centre','01','02','03'].includes(key))return key;
    assert(copy[key],lang+' missing summer translation '+key);
    return copy[key];
  };
  $('main').find('*').addBack().contents().each((_,node)=>{
    if(node.type==='text'){
      const key=node.data.trim();
      node.data=node.data.replace(key,()=>translate(key));
    }
  });
  $('main [aria-label]').each((_,node)=>$(node).attr('aria-label',translate($(node).attr('aria-label'))));
  $('main a[href="/"]').attr('href','/'+lang+'/');
  $('main a[href="/guides/winter-camp-malaysia/"]').attr('href','/guides/'+lang+'/winter-camp-malaysia/');
  $('main a[href^="https://wa.me/"]').each((_,node)=>{
    const url=new URL($(node).attr('href'));
    url.searchParams.set('text',copy.title+' — '+$(node).text().trim());
    $(node).attr('href',url.href);
  });
}

for(const routes of [placement,admissions,camp]){
  const pairs=languages.map(l=>[editions[l].tag,origin+routes[l]]);
  pairs.push(['x-default',origin+routes.en]);
  const links=pairs.map(([tag,url])=>'<link rel="alternate" hreflang="'+tag+'" href="'+url+'" />').join('');
  for(const lang of languages){
    const route=routes[lang], url=origin+route, tag=editions[lang].tag;
    const $=read(routes===camp?camp.en:route);
    if(routes===camp){
      if(lang!=='en')translateCamp($,lang);
      $('main a[href="'+camp.en+'"]').attr('href','#ng-summer-packages');
    }
    $('html').attr({lang:tag,dir:lang==='ar'?'rtl':'ltr'});
    $('link[rel=canonical]').attr('href',url);
    $('link[rel=alternate][hreflang]').remove();
    $('head').append(links);
    const menu=language(lang,routes).replaceAll('Select Language',label('Select Language',lang));
    $('.ng-shared-language').replaceWith(menu);
    if(routes!==placement){
      if(lang!=='en'){
        const title=routes===camp?summer[lang].title:$('main h1').first().text().trim();
        const description=routes===camp?summer[lang].description:study['From choosing a university to preparing documents and planning your arrival.'][lang];
        $('title').first().text(title);
        $('meta[property="og:title"]').attr('content',title);
        $('meta[name=description],meta[property="og:description"]').attr('content',description);
        $('meta[property="og:url"]').attr('content',url);
      }
      $('script[type="application/ld+json"]').each((_,node)=>{
        const data=JSON.parse($(node).text());
        if(!['WebPage','BlogPosting'].includes(data['@type']))return;
        data.inLanguage=tag;
        data[data.headline?'headline':'name']=$('title').first().text();
        data.description=$('meta[name=description]').attr('content');
        data[data.mainEntityOfPage?'mainEntityOfPage':'url']=url;
        if(routes===camp && data.primaryImageOfPage)data.primaryImageOfPage.url=$('meta[property="og:image"]').attr('content');
        $(node).text(JSON.stringify(data).replaceAll('<','\\u003c'));
      });
    }
    assert.equal($('link[rel=canonical]').attr('href'),url);
    assert.equal($('.ng-shared-language').length,2,route);
    for(const l of languages){
      assert.equal($('.ng-shared-language a[href="'+routes[l]+'"][hreflang="'+editions[l].tag+'"]').length,2,route+' '+l);
    }
    fs.mkdirSync(path.dirname(file(route)),{recursive:true});
    fs.writeFileSync(file(route),$.html());
    records.set(url,links.replaceAll('<link ','<xhtml:link '));
  }
}
const sitemap=file('/sitemap.xml');
let xml=fs.readFileSync(sitemap,'utf8').replace(/<url>[\s\S]*?<\/url>/g,item=>{
  const url=item.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if(!records.has(url))return item;
  const links=records.get(url);
  records.delete(url);
  return item.replace(/<xhtml:link\b[^>]*\/>/g,'').replace('</url>',links+'</url>');
});
const extra=Array.from(records,([url,links])=>'<url><loc>'+url+'</loc>'+links+'</url>').join('\n');
fs.writeFileSync(sitemap,xml.replace('</urlset>',extra+'\n</urlset>'));
