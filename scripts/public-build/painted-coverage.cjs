// Style actions by their role, not by whether they happen to be external.
// Replace only known legacy illustrations. Listing, logo, map and room photos stay intact.
const fs=require('node:fs'),path=require('node:path');
const {root}=require('./public-theme.cjs');
const art='/assets/painted-signboard/art/';
const registry=require('../../assets/painted-signboard/image-registry.json');
const universityMedia=require('../../assets/nextgenz-v8/university-heroes.json');
const approvedImages=new Set(Object.values(universityMedia).filter(x=>x.kind==='illustration').map(x=>x.src));
const byUniversity=Object.fromEntries(Object.entries(universityMedia).map(([code,entry])=>[code.toLowerCase(),entry]));
const distinctLevels={foundation:'student-orientation.webp',diploma:'engineering-robotics.webp',bachelor:'campus-walkway.webp',master:'business-case-study.webp',phd:'postgraduate-research.webp',other:'university-open-day.webp'};
const relatedArt={
 'furnished-apartments-for-students-malaysia.html':'kl-one-bed-concept.webp',
 'choosing-student-apartment-malaysia.html':'room-daylight-check.webp',
 'first-weeks-accommodation-malaysia.html':'room-commute-check.webp'
};
const counts={pictures:0,tileActions:0,buttons:0,labels:0,duplicateLanguageBars:0};
function picture($,img,name){
 if(!img.length||!name||!fs.existsSync(path.join(root,art.slice(1),name)))return;
 const old=img.attr('src');
 if(old===art+name)return;
 const picture=img.parent('picture');
 if(picture.length)picture.find('source').remove();
 img.attr({src:art+name,width:name.startsWith('hero-')?'1680':'620',height:name.startsWith('hero-')?'690':'420',alt:'','data-ps-feature-art':''}).removeAttr('srcset sizes');
 if(name.endsWith('-1680.webp')){
   const src=art+name.replace('-1680.webp','-mobile.webp');
   if(!picture.length)img.wrap('<picture></picture>');
   img.before($('<source>').attr({media:'(max-width: 700px)',srcset:src}));
   img.attr({srcset:art+name.replace('-1680.webp','-960.webp')+' 960w, '+art+name+' 1680w',sizes:'100vw'});
 }
 counts.pictures++;
}
const clean=file=>file.replace(/(^|\/)(?:ar|zh|fr|ms)\//g,'$1');
const themeName=(s)=>{
 if(/ielts|toefl/.test(s))return'ielts-writing.webp';
 if(/biology|pharma|medic|dent|nurs|health|psycholog|nutrition/.test(s))return'health-sciences.webp';
 if(/robot|engineer|comput|techno|software|mechanic|physics/.test(s))return'engineering-robotics.webp';
 if(/business|econom|financ|account|mba|market|logistics|manage/.test(s))return'business-case-study.webp';
 if(/doctoral|doctorate|phd|research|master|postgradu/.test(s))return'postgraduate-research.webp';
 if(/english|language/.test(s))return'english-group-class.webp';
 if(/cost|budget|visa|admission|entry|apply/.test(s))return'application-checklist.webp';
 return ['campus-walkway.webp','programme-research.webp','student-orientation.webp','university-open-day.webp'][Array.from(s).reduce((v,c)=>(Math.imul(v,31)+c.charCodeAt(0))>>>0,7)%4];
};
function paint(el,type='secondary'){
 if(!el.length||el.is('[data-ps-control]'))return;
 el.attr('data-ps-control',type).addClass('ps-action'); counts.buttons++;
}
function pullActions($,container,links){
 if(!container.length||!links.length)return;
 const row=$('<div class="ps-action-row">');
 links.each((_,node)=>{
   const a=$(node),button=a.clone().removeClass('ng-why-text-link');
   a.replaceWith($('<span>').text(a.text()));paint(button);row.append(button);
 });
 container.after(row);
}
function coverage($,content,file){
 const name=clean(file);const isCatalogue=/^programmes\//.test(name);
 const opening=content.find('[data-ng-full-bleed] .ng-fb-image img').first();
 const src=opening.attr('src')||'';
 const code=name.match(/^programmes\/universities\/([^/.]+)\.html$/)?.[1];
 const campus=code&&byUniversity[code];
 const courseCode=name.match(/^programmes\/courses\/([^/]+)\//)?.[1];
 const courseCampus=courseCode&&byUniversity[courseCode];
 const legacyCampus=courseCampus?.kind==='illustration'&&src.startsWith('/assets/nextgenz-v8/universities/');
 const lang=($('html').attr('lang')||'en').split('-')[0];
 function useCampus(entry){
   opening.attr({src:entry.src,width:entry.width,height:entry.height,
     sizes:'(max-width: 820px) 100vw, 55vw',alt:entry.alt?.[lang]||entry.alt?.en||''});
   if(entry.srcset)opening.attr('srcset',entry.srcset);
   else opening.removeAttr('srcset');
   opening.closest('[data-ng-full-bleed]').attr('data-ps-campus-hero','');
   counts.pictures++;
 }
 // A university banner uses its own full-resolution artwork, not a small
 // catalogue thumbnail. Photos remain genuine. Use a dedicated art panel.
 if(campus&&opening.length&&fs.existsSync(path.join(root,campus.src.slice(1)))){
   useCampus(campus);
 } else if(src.startsWith('/assets/nextgenz-v8/editorial/')||approvedImages.has(src)||legacyCampus||src.startsWith('/assets/nextgenz-v7/sections/')){
   const hero=content.find('[data-ng-full-bleed]').first();
   if(hero.is('[data-ng-full-bleed="stayGuide"]')){
     picture($,opening,relatedArt[name.split('/').pop()]||'kl-neighbourhood.webp');
     hero.attr('data-ps-scene-hero','');
   }else if(/^programmes\/(courses|subjects|topics|levels)\//.test(name)){
     const subject=themeName(name);
     const surface=distinctLevels[name.match(/levels\/([^/.]+)\.html$/)?.[1]]||subject;
     // Generic course names can keep their institution's full artwork.
     if(courseCampus?.kind==='illustration'&&(approvedImages.has(src)||legacyCampus)&&/^(?:campus-walkway|programme-research|student-orientation|university-open-day)\.webp$/.test(surface)){
       useCampus(courseCampus);
     }else{
       picture($,opening,surface);hero.attr('data-ps-scene-hero','');
     }
   }else if(name==='programmes/index.html'||name==='about-nextgenz-centre.html'){
     picture($,opening,'hero-study-1680.webp');
   }else if(/english|ielts|toefl/.test(name)&&!/camp/.test(name)){
     picture($,opening,'hero-english-1680.webp');
   }

 }
 content.find('.stay-article').each((_,node)=>{
   const card=$(node),link=card.find('a[href]').first(),img=card.find('img').first();
   const href=(link.attr('href')||'').split('#')[0];
   const asset=relatedArt[href.split('/').pop()];
   if(!asset)return;
   picture($,img,asset);
   img.attr('data-ps-related-art','');
   link.attr('aria-label',card.find('h3').text().trim());
   if(!img.parent().is('a'))img.wrap($('<a class="ps-related-image-link" tabindex="-1" aria-hidden="true"></a>').attr('href',href));
   paint(link);
 });
 if(name==='why-malaysia.html'){
   if(!opening.closest('[data-ps-hero=why]').length)picture($,opening,'hero-study-1680.webp');
   const mainFigure=content.find('.ng-why-editorial figure').first();
   picture($,mainFigure.find('img').first(),'kl-golden-skyline.webp');
   const degreeCopy=content.find('.ng-why-editorial .ng-why-copy').first();
   const last=degreeCopy.find('ul').last();
   pullActions($,last.length?last:degreeCopy.children('p').last(),degreeCopy.find('p a,ul a'));
   const tags=content.find('.ng-why-hero-topics');
   const destinations=['#study-pathways','/programmes/english-language-centres.html','#student-life'];
   content.find('.ng-why-section').eq(1).attr('id','study-pathways');
   content.find('.ng-why-section').eq(2).attr('id','student-life');
   tags.children('span').each((i,e)=>{const a=$('<a>').attr('href',destinations[i]).text($(e).text());paint(a);$(e).replaceWith(a)});
   const referenceHooks=[
     ['.ng-why-note','View the official EMGS guide'],
     ['.ng-why-gallery-note','View the UNESCO listing']
   ];
   for(const [selector,label] of referenceHooks)content.find(selector).each((_,e)=>{
     const a=$(e).find('a').first();
     if(!a.length)return;
     const action=a.clone().text((a.attr('href')||'').endsWith('/faq')?'Open the official EMGS FAQ':label);
     a.replaceWith($('<span>').text(a.text()));
     paint(action);$(e).after($('<div class="ps-action-row">').append(action));
   });
 }
 if(name==='programmes/index.html'){
   const firstGrid=content.find('.tile[href*="/levels/"]').first().parent();
   firstGrid.prevAll('p').slice(0,2).each((_,node)=>{
     const p=$(node);
     if(p.find('a:not([data-ps-control])').length>1)pullActions($,p,p.find('a:not([data-ps-control])'));
   });
 }
 $('p.ng-search-context > a[href]').each((_,e)=>{const a=$(e);a.addClass('ps-resource-link');paint(a)});
 content.find('a.tile[href]').each((_,node)=>{
   const a=$(node), href=a.attr('href'),img=a.find('.ng-card-photo img').first();
   const legacy=img.attr('src')||'';
   if(legacy.startsWith('/assets/nextgenz-v7/sections/')||approvedImages.has(legacy)){
     const route=clean(href.replace(/^\//,''));
     const level=href.match(/\/levels\/([^/.]+)\.html/)?.[1];
     const u=href.match(/\/universities\/([^/.]+)\.html/)?.[1];
     const guide=name==='guides/index.html';
     const asset=level?distinctLevels[level]:guide&&/cost|living/.test(route)?'malaysia-mamak.webp':relatedArt[route.split('/').pop()]||themeName(route);
     if(u&&byUniversity[u])counts.pictures++;
     else picture($,img,asset);
   }
   // Tile is already an anchor: keep a single click and keyboard target.
   a.find('.arrow').each((_,e)=>{paint($(e));counts.tileActions++;});
 });
 content.find('.ng-why-btn,.ng-why-cta .ng-why-btn,.ng-why-actions a,form button[type=submit],a.ng-v7-uni-action,.ng-study-plan-steps h3 a').each((_,e)=>{
   const el=$(e);
   if(el.closest('form').length&&!isCatalogue)return;
   paint(el,el.is('.outline,.secondary')?'secondary':'primary');
 });
 content.find('a[href]').each((_,e)=>{
   const a=$(e);if(a.is('[data-ps-control]')||a.find('img,svg').length)return;
   const s=a.text().trim().replace(/\s+/g,' '), parent=a.parent();
   const own=parent.text().trim().replace(/\s+/g,' ')==s||a.parent().is('.actions,.cta-row,.button-row,.ng-why-actions');
   if(own&&!a.closest('nav,#footer,[class*="source"],.references').length&&/^(?:view |see |read |browse |open |compare |check |find |learn |explore |download |visitor |official |directions|عرض |استعرض |اطّلع |查看|浏览|下载|比较|打开)/iu.test(s)){
      a.addClass('ps-resource-link');paint(a);
   }
 });
 content.find('.ng-why-eyebrow,.tag,.ng-uni-pathways-label,.ng-meta-pill,.ng-gold-eyebrow').each((_,e)=>{
   const el=$(e);if(el.attr('class')==='tag'&&!el.closest('.tile').length)return;
   el.addClass('ps-painted-label');counts.labels++;
 });
 if(isCatalogue){
   content.find('button').filter((_,e)=>/^(clear|مسح|清除)$/i.test($(e).text().trim())).each((_,e)=>paint($(e)));
 }
 // Only remove duplicate switchers if every equivalent page remains reachable
 // through the shared header, including equivalent paths for translated pages.
 $('nav#ng-language-editions,nav[aria-label="Language editions"]').each((_,e)=>{
   const nav=$(e);const normalize=x=>{try{return new URL(x,'https://www.nextgenzcentre.space').pathname;}catch{return x;}};
   const inHeader=new Set($('[data-site-header] a[hreflang]').map((_,a)=>normalize($(a).attr('href'))).get());
   const alt=nav.find('a[hreflang]').map((_,a)=>normalize($(a).attr('href'))).get();
   if(alt.length&&alt.every(x=>inHeader.has(x))){nav.remove();counts.duplicateLanguageBars++}
 });
 $('#ng-site-footer .ng-footer-consult a,#ng-site-footer .ng-footer-consult button').filter((_,e)=>/explore program/i.test($(e).text())).each((_,e)=>paint($(e)));
}
module.exports={coverage,counts};
