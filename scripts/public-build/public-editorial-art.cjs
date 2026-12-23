'use strict';
const fs=require('node:fs'),path=require('node:path');
const {root}=require('./public-theme.cjs');
const {artCopy}=require('./public-art-copy.cjs');
const universities=require('../../assets/nextgenz-v8/university-heroes.json');
const campusArt=require('../../assets/painted-signboard/university-card-art.json');
const dir='/assets/painted-signboard/art/';
const homeArt={
 hero:'hero-home-1680.webp',universities:'campus-walkway.webp',whyMalaysia:'hero-why-1680.webp',
 services:'university-open-day.webp',process:'application-checklist.webp',agents:'business-case-study.webp',
 support:'nextgenz-advisory.webp',journal:'programme-research.webp',servicePlacement:'university-open-day.webp',
 serviceEnglish:'english-group-class.webp',serviceVisa:'student-airport-arrival.webp',about:'student-orientation.webp',
 portals:'programme-research.webp',contact:'nextgenz-advisory.webp'
};
const known=new Map(Object.entries(homeArt).map(([key,file])=>['/assets/nextgenz-v7/sections/'+key+'.webp',file]));
Object.entries({
 '/assets/nextgenz-v8/editorial/students-library-learning.webp':'programme-research.webp',
 '/assets/nextgenz-v8/editorial/international-student-life.webp':'hero-study-1680.webp',
 '/assets/nextgenz-v8/editorial/study-in-malaysia-graduates.webp':'hero-home-1680.webp',
 '/assets/english-packages/workshop.webp':'english-feedback.webp',
 '/assets/english-packages/classroom.webp':'english-group-class.webp',
 '/assets/english-packages/britannia-campus.webp':'english-conversation.webp',
 '/assets/winter-camp/hero-wide-md.webp':'camp-kl-outing.webp',
 '/assets/winter-camp/classroom-hd.webp':'camp-language-games.webp',
 '/assets/winter-camp/classroom-md.webp':'camp-language-games.webp',
 '/assets/winter-camp/activity-outing-hd.webp':'camp-kl-outing.webp',
 '/assets/winter-camp/activity-outing-md.webp':'camp-kl-outing.webp',
 '/assets/winter-camp/activity-culture-hd.webp':'camp-summer-poster.webp',
 '/assets/winter-camp/activity-culture-md.webp':'camp-summer-poster.webp',
 '/assets/winter-camp/activity-workshop-hd.webp':'camp-science-workshop.webp',
 '/assets/winter-camp/activity-workshop-md.webp':'camp-science-workshop.webp'
}).forEach(([k,v])=>known.set(k,v));
const legacyFour={
 '/assets/nextgenz-v8/universities/um-outdoor-study-group.webp':'UM',
 '/assets/nextgenz-v8/universities/usm-books-and-laptop.webp':'USM',
 '/assets/nextgenz-v8/universities/ukm-outdoor-discussion.webp':'UKM',
 '/assets/nextgenz-v8/universities/mmu-digital-study-outdoors.webp':'MMU'
};
const codeBySource=new Map([...Object.entries(universities).map(([code,entry])=>[entry.src,code]),...Object.entries(legacyFour)]);
const normalized=src=>'/'+String(src||'').replace(/^\/+/, '').split('?')[0];
const trueProperty=/^(?:services\/(?:stays\/|student-accommodation-malaysia(?:\/|\.html))|guides\/(?:first-weeks-accommodation|choosing-student-apartment|furnished-apartments-for-students))/;
const rows={campus:0,editorial:0};
function configureHomeArtwork(html){
 return html.replace(/(<script\b[^>]*\bid="nextgenz-visual-assets"[^>]*>)([\s\S]*?)(<\/script>)/,
  (_,before,asset,after)=>{
   const data=JSON.parse(asset);
   for(const [key,name] of Object.entries(homeArt))data.visuals[key]=dir+name;
   return before+JSON.stringify(data).replace(/</g,'\\u003c')+after;
  });
}
const disk=src=>fs.existsSync(path.join(root,src.slice(1)));
function applyArtwork($,content,file){
 const resource=file.replace(/(^|\/)(?:ar|zh|fr|ms|ko|ja|kk)\//g,'$1');
 // Do not replace a named property's real image, logos, diagrams, or storefront photos.
 if(/^shop\//.test(resource)||trueProperty.test(resource))return;
 const lang=($('html').attr('lang')||'en').split('-')[0];
 const hero=content.find('[data-ng-full-bleed] .ng-fb-image > img,[data-ng-full-bleed] .ng-fb-image > picture > img').first();
 content.find('img[src]').each((_,node)=>{
  const img=$(node),src=normalized(img.attr('src'));
  const isHero=hero[0]===node;
  let entry;
  const linked=img.closest('a.tile[href]').attr('href')?.match(/\/universities\/([^/.]+)\.html(?:$|#)/)?.[1].toUpperCase();
  const code=linked||codeBySource.get(src);
  if(code&&src.startsWith('/assets/nextgenz-v8/universities/')){
   const original=universities[code];
   if(original?.kind!=='illustration')return;
   entry=campusArt[code]||original;
   if(entry.src===src)return;
   rows.campus++;
  }else{
   const name=known.get(src);
   if(!name)return;
   entry={src:dir+name,width:name.includes('-1680')?1680:620,height:name.includes('-1680')?690:420,alt:{}};
   rows.editorial++;
  }
  if(!disk(entry.src))throw Error('Missing public art asset: '+entry.src);
  const pic=img.parent('picture');
  if(pic.length)pic.find('source').remove();
  img.attr({src:entry.src,width:entry.width,height:entry.height,alt:artCopy(entry.alt?.[lang]||entry.alt?.en||'')}).removeAttr('sizes srcset');
  if(entry.srcset)img.attr({srcset:entry.srcset,sizes:isHero?'(max-width: 820px) 100vw, 55vw':'(max-width: 650px) 94vw, 400px'});
  if(isHero&&!img.closest('[data-ps-campus-hero],[data-ps-scene-hero]').length)img.closest('[data-ng-full-bleed]').attr('data-ps-scene-hero','');
  const preview=$('meta[property="og:image"]');
  if(isHero&&normalized((preview.attr('content')||'').replace(/^https?:\/\/[^/]+/,''))===src){
   preview.attr('content','https://www.nextgenzcentre.space'+entry.src);
  }
 });
}
module.exports={applyArtwork,configureHomeArtwork,rows};
