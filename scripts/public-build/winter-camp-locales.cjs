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
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function render(c,lang,prices){
 const wa='https://wa.me/601167701210?text='+encodeURIComponent(c.message);
 const email='mailto:'+adm+'?subject='+encodeURIComponent(c.name);
 const title=c.title, description=c.description, canonical=sourceUrl(lang);
 const image=origin+'/assets/winter-camp/hero-wide.webp';
 const metadata=Object.entries({'og:type':'website','og:title':title,'og:description':description,'og:url':canonical,'og:site_name':'NextGenz Centre','og:image':image}).map(([k,v])=>'<meta property="'+k+'" content="'+esc(v)+'">').join('');
 const ctas='<div class="wc-buttons"><a class="wc-action" href="'+wa+'">'+esc(c.whatsapp)+'</a><a class="wc-action alt" href="'+email+'">'+esc(c.email)+'</a></div>';
 const json=JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,description,inLanguage:lang,url:canonical,primaryImageOfPage:{'@type':'ImageObject',url:image},publisher:{'@type':'Organization',name:'NextGenz Centre',url:origin}}).replace(/</g,'\\u003c');
 const cards=c.tracks.map((label,i)=>'<article class="wc-info wc-booking-card"><h3>'+esc(label)+'</h3><p class="wc-booking-price"><bdi>'+esc(prices[0][i])+'</bdi> <span>· '+esc(c.durations[0])+'</span></p><p>'+esc(c.summary[i])+'</p></article>').join('');
 const rows=prices.map((r,i)=>'<tr><th scope="row">'+esc(c.durations[i])+'</th>'+r.map((v,j)=>'<td data-label="'+esc(c.tracks[j])+'"><bdi>'+esc(v)+'</bdi></td>').join('')+'</tr>').join('');
 const faq=c.questions.map(([q,a])=>'<details class="wc-booking-itinerary"><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('');
 const related=[[c.home,'/'+lang+'/'],[c.courses,'/guides/english-courses-in-malaysia/'],[c.stays,'/services/student-accommodation-malaysia/']].map(([label,url])=>'<li><a href="'+url+'">'+esc(label)+'</a></li>').join('');
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+canonical+'">'+metadata+
 '<link rel="stylesheet" href="/guides/style.css?v=20261119-landing"><link rel="stylesheet" href="/assets/winter-camp/comic.css?v=4"><link rel="stylesheet" href="/assets/winter-camp/centered-hero.css?v=1"><link rel="stylesheet" href="/assets/winter-camp/booking-snapshot.css?v=1"><script type="application/ld+json">'+json+'</script></head><body><header></header><main id="main" class="ng-winter-full"><section class="section"><div class="wrap"><div class="wc">'+
 '<section class="wc-hero" aria-labelledby="winter-title"><picture class="wc-scene"><source media="(max-width:760px)" srcset="/assets/winter-camp/hero-portrait.webp 760w, /assets/winter-camp/hero-portrait-lg.webp 1220w" sizes="100vw"><img src="/assets/winter-camp/hero-wide.webp" srcset="/assets/winter-camp/hero-wide-md.webp 1280w, /assets/winter-camp/hero-wide.webp 1942w" sizes="100vw" alt="'+esc(c.art)+'" width="1942" height="809" fetchpriority="high" decoding="async"></picture><div class="wc-cover-copy"><div class="wc-cover-meta"><span class="wc-label">'+esc(c.eyebrow)+'</span><span class="wc-badge">2026–2027</span></div><h1 id="winter-title">'+esc(c.name)+'</h1><p>'+esc(c.intro)+'</p>'+ctas+'<div class="wc-jump"><a href="#ng-winter-compare">'+esc(c.feesLink)+'</a></div></div></section>'+
 '<section class="wc-section" id="ng-winter-compare"><h2>'+esc(c.compare)+'</h2><p class="wc-lead">'+esc(c.dates)+'</p><div class="wc-info-grid wc-booking-grid">'+cards+'</div><table class="wc-price"><caption>'+esc(c.table)+'</caption><thead><tr><th scope="col">'+esc(c.weeks)+'</th>'+c.tracks.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table><p class="wc-caption">'+esc(c.caveat)+'</p></section>'+
 '<section class="wc-section"><h2>'+esc(c.faq)+'</h2>'+faq+'</section><section class="wc-section"><h2>'+esc(c.consult)+'</h2>'+ctas+'<h3>'+esc(c.related)+'</h3><ul>'+related+'</ul></section></div></div></section></main><footer></footer></body></html>';
}
function writeWinterCampLocales(){
 const {load}=require('cheerio');
 const en=load(fs.readFileSync(path.join(root,sourcePath('en')),'utf8'));
 const prices=en('#ng-winter-compare .wc-price tbody tr').toArray().map(tr=>en(tr).find('td').toArray().map(td=>en(td).text().trim()));
 if(prices.length!==4||prices.some(row=>row.length!==3||row.some(v=>!/^RM[\d,]+$/.test(v))))throw Error('Unexpected English winter camp price table');
 for(const lang of extraCampLocales){
   const dest=path.join(root,sourcePath(lang));
   fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,render(copy[lang],lang,prices));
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
