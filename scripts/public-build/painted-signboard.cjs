// Painted Signboard sits on the existing public shell. Editorial galleries lead to existing
// NextGenz destinations; preserve SEO, fee records, portals and storefront controls.
'use strict';
const fs=require('node:fs'), path=require('node:path'), {load}=require('cheerio');
const {root}=require('./public-theme.cjs');
const {publicArtCopy}=require('./public-art-copy.cjs');
const {applyArtwork,rows:editorialArtwork}=require('./public-editorial-art.cjs');
const {coverage,counts}=require('./painted-coverage.cjs');
const {primary,secondary}=require('../../assets/painted-signboard/surfaces.js');
const arp='/assets/painted-signboard/art/';
const artExists=name=>fs.existsSync(path.join(root,arp.slice(1),name));
const winterAlt={kk:'Балалар жетекшімен бірге Куала-Лумпурды аралап жүр',ms:'Kanak-kanak meneroka Kuala Lumpur bersama pembimbing kem',ja:'子どもたちとガイドがクアラルンプールを探索する様子',ko:'캠프 가이드와 함께 쿠알라룸푸르를 탐방하는 아이들',fr:'Des enfants explorent Kuala Lumpur avec leur guide',en:'Children and a camp guide explore Kuala Lumpur',ar:'أطفال ومرشد المخيم يستكشفون كوالالمبور',zh:'孩子们与营地向导一起探索吉隆坡'};
const sceneLinks={
 'campus-walkway.webp':['/programmes/#ng-university-directory','Browse Malaysian universities'],
 'university-open-day.webp':['/programmes/#ng-university-directory','Compare universities'],
 'engineering-robotics.webp':['/programmes/courses/mmu/bachelor-of-science-hons-intelligent-robotics-b43ef2.html','Explore Intelligent Robotics at MMU'],
 'english-group-class.webp':['/programmes/english-language-centres.html#improve-english','Explore English courses'],
 'ielts-writing.webp':['/programmes/english-language-centres.html#ielts-preparation','Explore IELTS preparation'],
 'english-conversation.webp':['/programmes/english-language-centres.html#improve-english','Compare speaking and general English courses'],
 'english-feedback.webp':['/programmes/english-language-centres.html#class-schedules','Compare English class timetables'],
 'english-bookshop.webp':['/programmes/english-language-centres.html#improve-english','Explore practical English courses'],
 'english-schedule.webp':['/programmes/english-language-centres.html#class-schedules','See English class schedules'],
 'camp-language-games.webp':['/guides/summer-winter-camps-malaysia.html','See the winter English camp'],
 'camp-kl-outing.webp':['/guides/summer-winter-camps-malaysia.html','Explore winter camp outings'],
 'camp-family-arrival.webp':['/guides/first-weeks-accommodation-malaysia.html#first-night','Plan your first night in Malaysia'],
 'camp-team-map.webp':['/guides/english-summer-camp-malaysia.html','Explore the summer camp'],
 'camp-summer-poster.webp':['/guides/english-summer-camp-malaysia.html','See summer English classes'],
 'camp-science-workshop.webp':['/guides/english-summer-camp-malaysia.html','See summer camp activities'],
 'kl-rail.webp':['/guides/first-weeks-accommodation-malaysia.html#campus-journey','Compare the journey to campus'],
 'student-airport-arrival.webp':['/guides/first-weeks-accommodation-malaysia.html#first-night','Plan transport and check-in on arrival'],
 'malaysia-mamak.webp':['/guides/cost-of-studying-in-malaysia.html#daily-costs','See food and daily costs'],
 'kl-night-market.webp':['/guides/cost-of-studying-in-malaysia.html#daily-costs','Budget for food and daily life'],
 'kl-tropical-rain.webp':['/guides/first-weeks-accommodation-malaysia.html#campus-journey','Check the route from your stay to campus'],
 'student-room-viewing.webp':['/guides/choosing-student-apartment-malaysia.html#room-gallery','Check what an apartment gallery should show'],
 'nextgenz-advisory.webp':['/services/education-consultant-malaysia.html','See how NextGenz can help'],
 'application-checklist.webp':['/guides/how-to-study-in-malaysia.html#application-checklist','See the university application steps'],
 'student-orientation.webp':['/guides/malaysia-student-visa-emgs-guide.html#arrival','See your post-arrival steps'],
 'arrival-transit-guide.webp':['/guides/first-weeks-accommodation-malaysia.html#campus-journey','Check your campus transport options'],
 'programme-research.webp':['/programmes/#ng-university-directory','Shortlist universities and programmes'],
 'kl-golden-skyline.webp':['/why-malaysia.html#life-between-classes','Explore student life in Malaysia'],
 'kl-studio-concept.webp':['/guides/choosing-student-apartment-malaysia.html#room-layout','Compare studio and apartment layouts'],
 'kl-one-bed-concept.webp':['/guides/furnished-apartments-for-students-malaysia.html','See what a furnished stay can include'],
 'kl-family-flat-concept.webp':['/services/student-accommodation-malaysia/','See short stays for students and families'],
 'kl-neighbourhood.webp':['/guides/first-weeks-accommodation-malaysia.html#campus-journey','Compare neighbourhoods by commute'],
 'room-daylight-check.webp':['/guides/choosing-student-apartment-malaysia.html#room-gallery','See what to check in a room gallery'],
 'room-commute-check.webp':['/guides/first-weeks-accommodation-malaysia.html#campus-journey','Plan the route from your stay to campus']
};
const checkedSceneLinks=new Set();
const guideAnchors={
 'guides/first-weeks-accommodation-malaysia.html':[['Make the campus journey part of the decision','campus-journey'],['Plan your first night before you fly','first-night']],
 'guides/choosing-student-apartment-malaysia.html':[['Ask for a complete, relevant gallery','room-gallery'],['Start with the people and the layout','room-layout']],
 'guides/how-to-study-in-malaysia.html':[['4. Submit the application and review the offer','application-checklist']],
 'guides/malaysia-student-visa-emgs-guide.html':[['After arriving in Malaysia','arrival']],
 'guides/cost-of-studying-in-malaysia.html':[['Meals, transport and daily life','daily-costs']]
};
const catalog={
'why-malaysia.html':['life','Life between classes'],
'about-nextgenz-centre.html':['services','What it looks like to get started'],
'guides/how-to-study-in-malaysia.html':['campuses','From first visit to first class'],
'guides/english-courses-in-malaysia.html':['english','How English study can look'],
'guides/summer-winter-camps-malaysia.html':['camps','A look at camp activities'],
'guides/choosing-student-apartment-malaysia.html':['homes','What to look for on a room viewing'],
'guides/study-in-malaysia.html':['life','A day in student life'],
'guides/cost-of-studying-in-malaysia.html':['life','Everyday student expenses',3],
'guides/malaysia-student-visa-emgs-guide.html':['services','From documents to arrival',3],
'services/student-accommodation-malaysia.html':['homes','Getting ready for a room viewing',3],
'programmes/english-language-centres.html':['english','Inside an English class',3],
'guides/english-summer-camp-malaysia.html':['camps','How a camp day can look',3]
};
const edits={documents:0,sections:0,hero:0,resourceButtons:0,artBackfills:0,missingArt:0,protected:0,comparisons:0};
function heroMarkup($,key,alt){
 const original=arp+'hero-'+key;
 const width=key==='why'?1672:1680, height=key==='why'?941:690;
 return $('<picture></picture>').append(
   $('<source>').attr({media:'(max-width: 700px)',srcset:original+'-mobile.webp'}),
   $('<img>').attr({src:original+'-1680.webp',srcset:original+'-960.webp 960w, '+original+'-1680.webp '+width+'w',sizes:key==='why'?'(max-width: 820px) 100vw, 55vw':'100vw',width,height,decoding:'async',fetchpriority:'high',alt})
 );
}
const paletteArt=JSON.parse(fs.readFileSync(path.join(root,'assets/painted-signboard/image-registry.json'),'utf8'));
// Keep external destinations and semantic links intact. Only standalone visitor
// actions are promoted; never convert linked words inside editorial sentences.
const visitorText=/^(?:visitor (?:information|guide)|(?:official )?visitor information|directions\b|getting (?:here|there)\b|how to get (?:here|there)\b|معلومات الزوار|如何前往|访客信息|informations (?:pour les|aux) visiteurs|maklumat pelawat)/iu;
function resourceButtons($, main) {
 main.find('a[href]').each((_,n)=>{
   const a=$(n), url=a.attr('href')||'';
   if(!/^https?:\/\//i.test(url)||a.find('img,svg').length) return;
   const label=a.text().replace(/\s+/g,' ').trim(), parent=a.parent();
   if(!visitorText.test(label))return;
   // Mixed sentences and lists of cited sources remain normal links.
   if(parent.is('p,li')&&parent.text().replace(/\s+/g,' ').trim()!==label)return;
   if(a.closest('.nz-sources,.ng-sources,.sources,.references,[data-sources]').length)return;
   a.addClass('ps-resource-link').attr('data-ps-control','primary'); edits.resourceButtons++;
 });
}
function inferArt(file) {
 const key=file.replace(/(^|\/)(ar|zh|fr|ms|ko|ja|kk)\//,(_,prefix)=>prefix);
 const groups=[
  [/stay|accommodation|apartment|housing|rent|bukit-bintang/, 'homes',['kl-neighbourhood.webp','room-daylight-check.webp','room-commute-check.webp']],
  [/summer|winter|camp-/,'camps'], [/english|ielts|toefl/,'english'],
  [/robotic|engineer|comput|pharmacy|research|business|health|scien|universit|programmes/,'campuses'],
  [/admission|services|agent|visa|about|placement|shop|privacy/,'services'],
  [/malaysia|cost|living|arrival|guides/,'life']
 ];
 let options=[];
 for(const [rule,family,only] of groups) if(rule.test(key)){options=paletteArt.filter(a=>a.family===family&&(!only||only.includes(a.file)));break;}
 if(!options.length) options=paletteArt.filter(a=>a.family==='services');
 const code=Array.from(key).reduce((v,c)=>(Math.imul(v,31)+c.codePointAt(0))>>>0,23);
 const hint=/doctor|medical|health|pharma|nurs|dent/.test(key)?'health-sciences.webp':
 /mechanic|robotic|computer|engineering/.test(key)?'engineering-robotics.webp':
 /finance|account|business|econom|manag/.test(key)?'business-case-study.webp':
 /master|doctorate|phd|research/.test(key)?'postgraduate-research.webp':
 /ielts/.test(key)?'ielts-writing.webp':null;
 const pick=hint&&artExists(hint)?hint:options[code%options.length]?.file;
 return pick&&artExists(pick)?pick:null;
}
function backfillArt($, destination, file) {
 if(destination.find('img[src^="'+arp+'"], source[srcset^="'+arp+'"]').length) return;
 const src=inferArt(file);
 if(!src){edits.missingArt++;return;}
 const panel=$('<div class="ps-editorial-panel" aria-hidden="true"></div>');
 panel.append($('<img>').attr({src:arp+src,width:620,height:420,loading:'lazy',decoding:'async',alt:''}));
 const footer=$('#ng-site-footer,#footer').first();
 if(footer.length&&destination.has(footer).length)footer.before(panel);
 else destination.append(panel);
 edits.artBackfills++;
}
function screenshotCorrections($,file){
 const apply=(selectors,tone)=>$(selectors.join(',')).filter((_,e)=>$(e).is('a[href],button')&&!$(e).find('img').length).attr('data-ps-control',tone).addClass('ps-surface-action');
 apply(secondary,'secondary');apply(primary,'primary');
 if(file==='about-nextgenz-centre.html'){
   const seen=new Set();
   $('main aside a[href*="registerasstudent"]').each((_,e)=>{
     const a=$(e),key=a.text().trim()+'\n'+a.attr('href');
     if(seen.has(key))a.remove(); else seen.add(key);
   });
   $('main .article p:has(a[href*="educationmalaysia.gov.my/guidelines"])').each((_,e)=>{
     const p=$(e),row=$('<div class="ps-action-row ng-about-actions">');
     p.find('a').each((_,n)=>{const a=$(n);row.append(a.clone().attr('data-ps-control','secondary').addClass('ps-surface-action'));a.replaceWith($('<span>').text(a.text()))});
     p.after(row);
   });
 }
 if(/student-accommodation-malaysia(?:\/index)?\.html$/.test(file)){
   const p=$('.compare-stays .section-lead').first(),row=$('<div class="ps-action-row ps-stay-actions">');
   p.find('a[href^="/services/stays/"]').each((_,n)=>{const a=$(n);row.append(a.clone().attr('data-ps-control','secondary').addClass('ps-surface-action'));a.replaceWith($('<span>').text(a.text()))});
   if(row.children().length)p.after(row);
 }
}
function responsiveComparisons($, content, lang) {
 const comparisons=content.find('.catalog-comparison > table.catalog-table');
 const fallback={
   ar:['الجامعة','البرنامج المدرج','التفاصيل الرسمية للبرنامج','رسوم الدراسة لموعد التحاقك'],
   zh:['大学','课程目录中的专业','官方课程详情','当前入学批次的学费']
 };
 comparisons.each((_,node)=>{
   const table=$(node), region=table.parent();
   const headers=table.find('thead > tr > th');
   if(![3,4].includes(headers.length))throw Error('Unexpected programme comparison columns');
   const labels=headers.map((i,h)=>{
     const t=$(h);
     const mixedTotal=/Indicative international total payable|إجمالي تقديري للطلاب الدوليين|国际学生预计总应付费用/.test(table.text());
     const translated=mixedTotal&&i===headers.length-1?({en:'Fee or total cost reference',ar:'مرجع الرسوم أو إجمالي التكلفة',zh:'学费或总费用参考'}[lang]):fallback[lang]?.[i===headers.length-1?3:i];
     if(translated)t.text(translated);
     t.attr('role','columnheader');
     return t.text().trim();
   }).get();
   table.attr('role','table');
   table.children('thead,tbody').attr('role','rowgroup');
   table.find('tr').attr('role','row');
   table.find('tbody > tr').each((_,row)=>{
     const cells=$(row).children('td');
     if(cells.length!==labels.length)throw Error('Incomplete programme comparison row');
     cells.each((i,cell)=>$(cell).attr('role','cell').prepend(
       $('<span class="ps-cell-label" aria-hidden="true"></span>').text(labels[i])
     ));
   });
   const intro=region.prev('p');
   if(lang==='en'&&intro.length&&intro.text().includes('Select More beside a programme')){
     intro.text(intro.text().replace('Select More beside a programme','Select Fee breakdown'));
   }
   region.attr('data-ps-comparison',String(headers.length)).removeAttr('tabindex');
   if(fallback[lang]&&/^Compare/i.test(region.attr('aria-label')||'')){
     region.attr('aria-label',lang==='ar'?'مقارنة البرامج الجامعية':'比较大学课程');
   }
 });
 edits.comparisons+=comparisons.length;
 if(comparisons.length)$('head').append('<link rel="stylesheet" href="/assets/painted-signboard/comparison.css?v=1">');
}
function transform(file) {
 const src=fs.readFileSync(path.join(root,file),'utf8');
 if(!src.includes('data-site-header'))return;
 const isHome=/^(?:(en|ar|zh|fr|ms|ko|ja|kk)\/)?index\.html$/.test(file);
 const isShop=file==='shop/index.html';
 const $=load(src);
 if (!$('[data-site-header]').length||$('html[data-ng-painted]').length) return;
 if (/\/portal-app\.html|registerasstudent|registerasagent|student-login|agent-login/.test('/'+file)&&!isHome){
   edits.protected++;return;
 }
 const main=$('main,.wc[data-winter-comic],.sc[data-summer-camp]').first();
 const content=main.length?main:$('body');
 if(!isShop) resourceButtons($,content);
 const lang=($('html').attr('lang')||'en').split('-')[0];
 responsiveComparisons($,content,lang);
 for(const anchor of guideAnchors[file]||[]){
   const heading=main.find('h2').filter((_,e)=>$(e).text().trim()===anchor[0]).first();
   if(!heading.length)throw Error('Missing scene destination '+file);
   if(!(heading.attr('id')||'').length)heading.attr('id',anchor[1]);
   else if(heading.attr('id')!==anchor[1])heading.before($('<span class="ps-jump-target" aria-hidden="true"></span>').attr('id',anchor[1]));
 }
 if(file.endsWith('/english-language-centres.html')){
   const unique=new Set();
   main.find('.ecd-reference[data-centre]').each((_,e)=>{
     const el=$(e), code=el.attr('data-centre');
     if(!unique.has(code)){el.attr('id','centre-'+code);unique.add(code);}
   });
   if(unique.size<7)throw Error('English centre anchors incomplete: '+file);
 }
 $('html').attr('data-ng-painted','');
 $('head').append('<link rel="stylesheet" href="/assets/painted-signboard/theme.css?v=12"><link rel="stylesheet" href="/assets/painted-signboard/static-campus.css?v=2"><link rel="stylesheet" href="/assets/painted-signboard/motion.css?v=1"><script defer src="/assets/painted-signboard/surfaces.js?v=4"></script><script defer src="/assets/painted-signboard/motion.js?v=6"></script>');
 $('head script[src^="/assets/nextgenz-motion.js"]').attr('src','/assets/nextgenz-motion.js?v=painted-1');
 const head=$('[data-site-header]');
 $('#ng-site-footer .ng-footer-cta').each((i,n)=>$(n).attr('data-ps-control',i%2?'secondary':'primary'));

 head.find('a[href*="wa.me"],a[href*="/registerasstudent"]').filter((_,e)=>$(e).hasClass('nav-action')||$(e).hasClass('ng-nav-cta')||$(e).hasClass('rounded-full')).attr('data-ps-control','primary');
 if(isHome){
   $('html').attr('data-ps-home','');
   $('head').append('<style>html[data-ng-painted] .ng-crawl-first .hero-first{background-image:linear-gradient(90deg,#081120f8,#08112080 50%,#08112028),url("/assets/painted-signboard/art/hero-home-1680.webp")}@media(max-width:700px){html[data-ng-painted] .ng-crawl-first .hero-first{background-image:linear-gradient(0deg,#081120f8,#08112063),url("/assets/painted-signboard/art/hero-home-mobile.webp")}}</style>');
   const studyImages=['programme-research.webp','business-case-study.webp','application-checklist.webp','student-airport-arrival.webp'];
   $('.ng-study-plan-steps > li').each((i,n)=>{
     const name=studyImages[i];
     if(name&&artExists(name)) $(n).prepend($('<img class="ps-step-art">').attr({src:arp+name,width:'620',height:'420',alt:'',loading:'lazy',decoding:'async'}));
   });
   edits.hero++;
 }
 if(!isHome&&!isShop){
   const opening=main.find('[data-ng-full-bleed],[data-ng-public-hero],.wc-hero,.sc-hero').first();
   main.find('a.button,a.btn,a.ep-btn,a.nz-button,a.nz-action,a.sc-button,a.wc-button,a.wc-action,a.wc-ghost,a.ng-btn,a.ecd-button,[data-ng-action]').each((_,n)=>{
      const el=$(n), c=el.attr('class')||'';
      el.attr('data-ps-control',/ghost|outline|secondary|btn-alt|\balt\b/.test(c)?'secondary':'primary');
   });
   const localized=file.replace(/(^|\/)(ar|zh|fr|ms|ko|ja|kk)\//,(_,pre)=>pre);
   const key=localized==='guides/english-courses-in-malaysia.html'?'english':localized==='guides/how-to-study-in-malaysia.html'?'study':localized==='why-malaysia.html'?'why':null;
   if(localized==='guides/summer-winter-camps-malaysia.html'&&artExists('hero-winter-1680.webp')){
     const winter=opening.find('picture.wc-scene').first();
     if(winter.length){
       const next=heroMarkup($,'winter',winterAlt[lang]||winterAlt.en).addClass('wc-scene');
       next.find('source').attr('media','(max-width: 760px)');
       winter.replaceWith(next); edits.hero++;
     }
   }
   if(key&&artExists('hero-'+key+'-1680.webp')){
     const block=opening.find('.ng-fb-image').first();
     if(block.length){
       block.empty().append(heroMarkup($,key,''));
       opening.attr('data-ps-hero',key);
       if(key==='why'){
         opening.attr('data-ps-scene-hero','');
         $('meta[property="og:image"]').attr('content','https://www.nextgenzcentre.space'+arp+'hero-why-1680.webp');
       }
       edits.hero++;
     }
   }
   // Share the gallery with translated guides that have local captions.
   const group=catalog[localized];
   const labels=group && require('./guide-scenes.cjs')[group[0]]?.[lang];
   if(group && (lang==='en'||labels) && main.length){
     const heading=labels?.[0]||group[1];
     const selected=file==='guides/how-to-study-in-malaysia.html'?['campus-walkway.webp','english-group-class.webp','engineering-robotics.webp']:null;
     const rows=(selected?selected.map(name=>paletteArt.find(x=>x.file===name)):paletteArt.filter(x=>x.family===group[0])).filter(x=>artExists(x.file));
     if(rows.length){
       const section=$('<section class="ps-scenes"></section>').attr('aria-label',heading);
       section.append($('<h2></h2>').text(heading));
       const grid=$('<div class="ps-scene-grid"></div>');
       if(file==='why-malaysia.html')section.attr('id','life-between-classes');
       rows.slice(group[2]||0,(group[2]||0)+3).forEach((item,i)=>{
         const image=$('<img>').attr({src:arp+item.file,width:'620',height:'420',alt:'',loading:'lazy',decoding:'async'});
         const title=$('<strong>').text(labels ? labels[1+2*i] : item.caption);
         const href=sceneLinks[item.file]?.slice();
         if(labels && href?.[0]==='/'+localized)href[0]='/'+file+(i===1?'#camp-experience':'#camp-study');
         if(!href)throw Error('Missing editorial scene destination for '+item.file);
         checkedSceneLinks.add(href[0]);
         const figure=$('<figure></figure>');
         const content=$('<a class="ps-scene-link"></a>').attr('href',href[0]).append(image,$('<span class="ps-scene-caption"></span>').append(title,$('<span class="ps-scene-next"></span>').text((labels ? labels[2+2*i] : href[1])+(lang==='ar'?' ←':' →'))));
         figure.append(content);
         grid.append(figure);
       });
       section.append(grid);
       main.append(section); edits.sections++;
     }
   }
 }
 if(!isShop)coverage($,content,file);
 screenshotCorrections($,file);
 if(!isHome)backfillArt($,content,file);
 applyArtwork($,content,file);
 publicArtCopy($);
 fs.writeFileSync(path.join(root,file),$.html()); edits.documents++;
}
const all=['index.html','about-nextgenz-centre.html','why-malaysia.html','privacy-policy.html','shop/index.html'];
for(const dir of ['programmes','guides','services','ar','zh','fr','ms','ko','ja','kk']){
 for(const name of fs.readdirSync(path.join(root,dir),{recursive:true})){
   if(name.endsWith('.html'))all.push(dir+'/'+name);
 }
}
for(const file of new Set(all)){if(fs.existsSync(path.join(root,file)))transform(file)}
if(edits.documents<3500||edits.hero<5||edits.sections<6||edits.resourceButtons<51||edits.comparisons<162||edits.missingArt>0)throw Error('Unexpected Painted Signboard coverage '+JSON.stringify(edits));
console.log('[painted-signboard] '+JSON.stringify(edits));

console.log('[painted-coverage] '+JSON.stringify(counts));
console.log('[public-editorial-art] '+JSON.stringify(editorialArtwork));
if(counts.pictures<3600||counts.tileActions<135)throw Error('Incomplete visible artwork/action coverage');

for(const target of checkedSceneLinks){
 const [route,fragment]=target.slice(1).split('#');
 const dest=path.join(root,route.endsWith('/')?route+'index.html':route);
 if(!fs.existsSync(dest))throw Error('Missing gallery destination '+target);
 if(fragment&&!load(fs.readFileSync(dest,'utf8'))('[id="'+fragment+'"]').length)throw Error('Missing gallery landing section '+target);
}
console.log('[painted-signboard] Checked '+checkedSceneLinks.size+' distinct editorial destinations');
