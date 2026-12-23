'use strict';
const fs=require('node:fs'), path=require('node:path'), copy=require('./winter-camp-copy.cjs');
const root=path.resolve(__dirname,'../..');
const origin='https://www.nextgenzcentre.space';
const sourceName='summer-winter-camps-malaysia.html';
const cleanCamp='/guides/winter-camp-malaysia/';
const extraCampLocales=Object.keys(copy);
const campLocales=['en','ar','zh',...extraCampLocales];
const sourcePath=lang=>'/guides/'+(lang==='en'?'':lang+'/')+sourceName;
const cleanPath=lang=>'/guides/'+(lang==='en'?'':lang+'/')+'winter-camp-malaysia/';
const sourceUrl=lang=>origin+sourcePath(lang);
const adm='Admission@nextgenzcentre.space';
// Use the approved English document as the only source of camp markup.
// Look up literal source strings so reordering sections cannot shift translations.
const messages=require('./winter-camp-messages.json');
function localizeMain($,lang,c){
 const translate=value=>{
   const key=value.trim();
   if(!key || /^(?:RM[\d,]+|[12])$/.test(key))return value;
   const translated=messages[key]?.[lang];
   if(!translated)throw Error('Missing winter camp translation '+lang+' '+key);
   return value.replace(key,()=>translated);
 };
 $('main, main *').contents().each((_,node)=>{
   if(node.type==='text')node.data=translate(node.data);
 });
 for(const attr of ['alt','aria-label','data-label']){
   $('main ['+attr+']').each((_,node)=>$(node).attr(attr,translate($(node).attr(attr))));
 }
 if(!c)return;
 $('main a[href^="https://wa.me/"]').each((_,node)=>{
   const anchor=$(node), url=new URL(anchor.attr('href'));
   const stay=anchor.closest('.wc-stay-cta').length;
   url.searchParams.set('text',stay?anchor.text()+' — '+c.message:c.message);
   anchor.attr('href',url.href);
 });
}
function render(load,template,lang,c){
 const $=load(template);
 $('html').attr('lang',lang);
 $('header,footer').empty();
 $('title').text(c.title);
 $('meta[property="og:title"]').attr('content',c.title);
 $('meta[name="description"],meta[property="og:description"]').attr('content',c.description);
 $('link[rel="canonical"]').attr('href',sourceUrl(lang));
 $('meta[property="og:url"]').attr('content',sourceUrl(lang));
 const schema=$('script[type="application/ld+json"]').first();
 schema.text(JSON.stringify({...JSON.parse(schema.html()),headline:c.title,description:c.description,
   mainEntityOfPage:sourceUrl(lang),inLanguage:lang}).replace(/</g,'\\u003c'));
 localizeMain($,lang,c);
 $('.wc-close').append($('<a class="wc-action alt">').attr('href','mailto:'+adm+'?subject='+encodeURIComponent(c.name)).text(c.email));
 return $.html();
}
function writeWinterCampLocales(){
 const {load}=require('cheerio');
 const template=fs.readFileSync(path.join(root,sourcePath('en')),'utf8');
 const en=load(template);
 const prices=en('#ng-winter-compare .wc-price tbody tr').toArray().map(tr=>en(tr).find('td').toArray().map(td=>en(td).text().trim()));
 if(prices.length!==4||prices.some(row=>row.length!==3||row.some(v=>!/^RM[\d,]+$/.test(v))))throw Error('Unexpected English winter camp price table');
 for(const lang of extraCampLocales){
   const dest=path.join(root,sourcePath(lang));
   fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,render(load,template,lang,copy[lang]));
 }
 // Preserve regional metadata and enquiry links from the existing editions.
 for(const lang of ['ar','zh']){
   const target=path.join(root,sourcePath(lang));
   const page=load(fs.readFileSync(target,'utf8')), master=load(template);
   const contactSelector='a[href^="https://wa.me/"]';
   localizeMain(master,lang);
   for(const panel of ['.wc-hero','.wc-stay-cta','.wc-close']){
     const href=page(panel).find(contactSelector).attr('href');
     if(!href)throw Error('Missing contact in '+lang+' '+panel);
     master(panel).find(contactSelector).attr('href',href);
   }
   page('main').replaceWith(master.html('main'));
   if(lang==='ar'){
     // The artwork pass replaces the picture element later in the build.
     page('head').append('<style id="wc-static-banner">#winter-camp-malaysia :is(.wc-scene,.wc-scene img,.wc-cover-copy,#winter-title){animation:none!important;transition:none!important;transform:none!important}</style>');
   }
   fs.writeFileSync(target,page.html());
 }
 const file=path.join(root,sourcePath('zh')), zh=load(fs.readFileSync(file,'utf8'));
 const title='2027马来西亚寒假英语冬令营｜吉隆坡儿童营期与费用｜NextGenz';
 const description='了解2026–2027年马来西亚吉隆坡儿童寒假英语冬令营。比较上午英语、密集英语和英语课加活动三种方案，以及1–4周的营期、课时、适龄分组与费用。报名及住宿安排请向NextGenz确认。';
 zh('title').text(title);zh('meta[property="og:title"]').attr('content',title);
 zh('meta[name="description"],meta[property="og:description"]').attr('content',description);
 zh('#winter-title').text('马来西亚吉隆坡寒假英语冬令营');
 zh('.wc-cover-copy>p').first().text('按孩子的年龄、英语水平和出行日期，比较吉隆坡的三种寒假英语课程。查看1–4周费用、每日课时和活动包含项目；住宿另计。');
 const hero=zh('.wc-cover-copy .wc-buttons').first();
 if(!hero.length)throw Error('Chinese winter camp contact panel missing');
 hero.prepend('<a class="wc-action" href="mailto:'+adm+'?subject='+encodeURIComponent('中国大陆家庭｜吉隆坡寒假英语冬令营')+'">发邮件查询营期和费用</a>');
 hero.after('<p class="wc-caption">从中国大陆出发？如果不便使用 WhatsApp，可以直接发邮件告知孩子的年龄、英语水平、出行日期与希望参加的周数。请先确认分班、活动安排和书面总费用，再预订机票。</p>');
 zh('script[type="application/ld+json"]').each((_, el)=>{
   const tag=zh(el), data=JSON.parse(tag.html());
   if(data['@type']==='BlogPosting')tag.text(JSON.stringify({...data,headline:title,description,dateModified:'2026-12-14'}).replace(/</g,'\\u003c'));
 });
 fs.writeFileSync(file,zh.html());
}
const homeLabel={...Object.fromEntries(extraCampLocales.map(lang=>[lang,copy[lang].name])),en:'Malaysia Winter English Camp',zh:'马来西亚吉隆坡寒假英语冬令营',ar:'مخيم اللغة الإنجليزية الشتوي في ماليزيا'};
module.exports={writeWinterCampLocales,extraCampLocales,campLocales,sourceName,sourcePath,cleanPath,cleanCamp,homeLabel};
