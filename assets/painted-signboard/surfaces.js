'use strict';
// One selector map for the HTML build and the live React / storefront views.
(() => {
 const primary=[
  '.ng-preview-action:first-of-type','.ng-immersive-cta','.ng-wide-page-content .ng-gold-button',
  '.ng-teaser-card a.ng-gold-button','.ng-teaser-intro > span > a[href*="wa.me"]',
  '.ng-service-card a[href*="wa.me"]','.ng-services-section a[href*="wa.me"]:not(.ng-centre-card a)',
  '.ng-portal-card button:first-child','#agentForm button[type="submit"]',
  '.ng-country-recognition a[href*="wa.me"]','#universities a[href*="wa.me"]:not(.ng-v7-university-card a)',
  '.ng-faq-section a[href*="wa.me"]','.collection-planner-grid a[href*="wa.me"]',
  '.wc-stay-links a[href^="/services/stays/"]','.store-banner .button.gold','#products button.button.gold',
  '#product-detail button.button.gold'
 ];
 const secondary=[
  '.ng-preview-action:not(:first-of-type)','.ng-wide-page-content a[href$="#how-to-book"]',
  '.ng-teaser-head a,.ng-teaser-head button','.ng-teaser-card a.ng-course-detail-link',
  '.ng-teaser-card a.ng-topic-chip','.ng-teaser-card .ng-enquire-strip a','.ng-teaser-intro > span > a[href*="registerasstudent"]',
  '.ng-teaser-more','.ng-teaser-intro button.ng-topic-chip','.ng-service-card .p-6 > a',
  '.ng-service-card a[href*="student-accommodation"]:not(:has(img))','.ng-service-card a[rel~="sponsored"]',
  '.ng-centre-card a[href*="wa.me"]','.ng-portal-card a[href],.ng-portal-card button',
  '.ng-process-section a[href*="wa.me"]','.ng-teaser-intro a[href^="/programmes/find/"]','.ng-articles-hub button[aria-pressed]','.ng-faq-section .inline-flex[href]','.ng-country-recognition a[href]','.ng-wide-page-content a[href*="student-accommodation"]',
  '.ng-articles-hub a[href]:not(:has(img))','.ng-nav-program-btn',
  '.wc-jump a[href],.sc-jump a[href]','.catalog-wide > h2 > a[href],.catalog-list > li > a[href]',
  '.catalog-list .fee a[href]','.collection-planner-grid article > a[href]',
  '.compare-stays .ps-stay-actions a[href]','.ng-about-actions a[href]',
  '#products .detail-link,#products .link-button,#products .showcase-link','#product-detail .detail-info .detail-link',
  '.store-banner .button:not(.gold)'
 ];
 const labels='.ng-eyebrow,.ng-time-pill,.ng-step-card [class*="tracking"],.wc-label,.wc-season,.sc-label,.ng-preview-eyebrow,.ng-centre-photo-label,.shop-guide .eyebrow,.ng-teaser-label,.product-card .product-info [class*="status"]';
 const artwork=[
  ['.ng-preview-about .ng-preview-panorama-photo','kl-golden-skyline.webp'],
  ['.ng-preview-services .ng-preview-panorama-photo','nextgenz-advisory.webp'],
  ['.ng-preview-process .ng-preview-panorama-photo','student-airport-arrival.webp'],
  ['.ng-preview-faq .ng-preview-panorama-photo','programme-research.webp'],
  ['#student-life .ng-immersive-image','hero-study-1680.webp'],
  ['.ng-wide-page-services .ng-wide-page-photo img','hero-study-1680.webp'],
  ['.ng-wide-page-process .ng-wide-page-photo img','student-airport-arrival.webp'],
  ['.ng-wide-page-faq .ng-wide-page-photo img','nextgenz-advisory.webp'],
  ['.ng-wide-page-agents .ng-wide-page-photo img','business-case-study.webp'],
  ['.ng-wide-page-articles .ng-wide-page-photo img','campus-walkway.webp'],
  ['.ng-wide-page-portals .ng-wide-page-photo img','programme-research.webp'],
  ['.ng-process-bg-art img','student-airport-arrival.webp'],
  ['.ng-agents-bg-art img','nextgenz-advisory.webp'],
  ['#services .ng-service-card:nth-child(2) img','nextgenz-advisory.webp'],
  ['#services .ng-service-card:nth-child(3) img','english-group-class.webp'],
  ['#services .ng-service-card:nth-child(4) img','student-airport-arrival.webp'],
 ];
 const asset='/assets/painted-signboard/art/';
 const library=['campus-walkway.webp','university-open-day.webp','business-case-study.webp','postgraduate-research.webp','student-orientation.webp','arrival-transit-guide.webp','english-conversation.webp','kl-golden-skyline.webp','programme-research.webp','english-feedback.webp','student-airport-arrival.webp','nextgenz-advisory.webp'];
 const classes={primary,secondary,labels,artwork,asset,library};
 if(typeof module==='object' && module.exports){module.exports=classes;return;}
 const page=document.documentElement;
 if(!page.hasAttribute('data-ng-painted'))return;
 const root=document.getElementById('root')||document.querySelector('main');
 function mark(el,value){
  if(!el.matches('a[href],button')||el.matches('a:has(img),button:has(img)'))return;
  if(el.dataset.psControl!==value)el.dataset.psControl=value;
  el.classList.add('ps-surface-action');
 }
 function swap(el,name){
  if(!el||!name)return;
  const src=el.getAttribute('src')||'';
  // Keep all photography of named properties and original product photos.
  if(!src.startsWith('/assets/nextgenz-')&&!src.startsWith(asset))return;
  const next=asset+name;if(src===next)return;
  el.src=next;el.removeAttribute('srcset');el.removeAttribute('sizes');
  el.setAttribute('data-ps-surface-art','');
  el.alt='';
 }
 function process(){
  // Admin and portals keep their authenticated UI untouched; use public component scopes.
  document.querySelectorAll(secondary.join(',')).forEach(el=>mark(el,'secondary'));
  document.querySelectorAll(primary.join(',')).forEach(el=>mark(el,'primary'));
  document.querySelectorAll('.ng-country-recognition button[aria-pressed],.ng-articles-hub button[aria-pressed]').forEach(el=>mark(el,el.getAttribute('aria-pressed')==='true'?'primary':'secondary'));
  document.querySelectorAll(artwork.map(x=>x[0]).join(',')).forEach(el=>swap(el,artwork.find(x=>el.matches(x[0]))?.[1]));
  document.querySelectorAll('.ng-centre-card-photo img').forEach((el,i)=>swap(el,['english-group-class.webp','english-conversation.webp','english-feedback.webp','ielts-writing.webp','english-bookshop.webp','english-schedule.webp','programme-research.webp'][i%7]));
  document.querySelectorAll('.ng-articles-hub article img').forEach((el,i)=>swap(el,library[i%library.length]));
 }
 let pending=false;
 const watch=new MutationObserver(()=>{ if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;process()}); });
 process();
 if(root)watch.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 // Product detail is a native dialog outside main; preserve Shopify listeners and links.
 const detail=document.getElementById('product-detail');
 if(detail)watch.observe(detail,{childList:true,subtree:true});
})();
