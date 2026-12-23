// Compile the homepage navigation for static public pages, without booting the app.
const fs=require('node:fs'),path=require('node:path');
const {load}=require('cheerio'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {transformSync}=require('esbuild'),postcss=require('postcss'),tailwind=require('tailwindcss');
const el=React.createElement,root=path.resolve(__dirname,'../..');
const {editions,homeAlternates:homes}=require('./edition-config.cjs');
const languages=Object.fromEntries(Object.entries(editions).map(([code,{flag,name,tag}])=>[code,[flag,name,tag]]));
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prefix='ng-shared-header';
function language(lang,alternates,home=false) {
 const [flag,label]=languages[lang];
 const available=Object.keys(alternates).length>1;
 const links=Object.entries(languages).filter(([code])=>!available||alternates[code]).map(([code,[f,l,tag]])=>`<a href="${escape(alternates[code]||homes[code])}" lang="${tag}" ${available?'hreflang="'+tag+'" ':''}data-edition class="block px-4 py-2 text-xs text-white hover:bg-[#1a2f50]"${alternates[code]&&code===lang?' aria-current="page"':''}><span aria-hidden="true">${f}</span> ${l}</a>`).join('');
 const otherHomes=available&&!home ? Object.keys(languages).filter(code=>!alternates[code]).map(code=>{const [f,l,tag]=languages[code];return '<a href="'+homes[code]+'" lang="'+tag+'" data-edition class="block px-4 py-2 text-xs text-white"><span aria-hidden="true">'+f+'</span> '+l+'</a>';}).join('') : '';
 const other=otherHomes ? '<div class="ng-auto-languages"><span>Homepage languages</span>'+otherHomes+'</div>' : '';
 const missing=Object.keys(languages).filter(code=>code!==lang&&!alternates[code]);
 const translated={en:'Automatic translations',ar:'ترجمة آلية',zh:'自动翻译',fr:'Traduction automatique',ms:'Terjemahan automatik',ja:'自動翻訳',ko:'자동 번역',kk:'Автоматты аударма'};
 const onDemand=missing.length?'<div class="ng-auto-languages"><span>'+translated[lang]+' · Google ↗</span>'+missing.map(code=>'<button type="button" lang="'+languages[code][2]+'" data-translate-page="'+code+'">'+languages[code][1]+'</button>').join('')+'</div>':'';
 const automatic=home
  ? '<div class="ng-auto-languages"><span>Automatic translations</span>'+[['es','Español'],['ru','Русский'],['tr','Türkçe'],['id','Bahasa Indonesia']].map(([code,name])=>`<button type="button" data-ng-autotranslate="${code}">${name}</button>`).join('')+'</div>'
  : onDemand;
 return `<details translate="no" class="relative inline-block text-left ng-shared-language"><summary aria-label="Select Language" class="bg-[#0A1633] hover:bg-[#1a2f50] text-white border border-[#C5A059]/60 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"><span class="text-sm" aria-hidden="true">${flag}</span><span class="ng-nav-language-current hidden sm:inline-block font-semibold">${label}</span><i class="fa-solid fa-chevron-down text-[10px] text-[#C5A059]" aria-hidden="true"></i></summary><div class="absolute mt-2 w-52 rounded-2xl bg-[#0A1633] border border-[#C5A059]/40 shadow-2xl py-2 z-50 ng-language-panel divide-y divide-gray-800"><div class="px-3 py-1.5 text-[10px] font-bold text-[#C5A059] uppercase tracking-wider flex items-center gap-1"><i class="fa-solid fa-globe" aria-hidden="true"></i> ${available?'Select Language':'Homepage languages'}</div><div class="max-h-64 overflow-y-auto py-1">${links}${automatic}${other}</div></div></details>`;
}
function createRenderer(source) {
 const begin=source.indexOf('const englishProgrammeOptions'),end=source.indexOf('// ==== components/Footer.tsx ====');
 if(begin<0||end<=begin)throw Error('Homepage header source moved');
 const js=transformSync(source.slice(begin,end),{loader:'tsx',target:'es2019'}).code;
 return new Function('React','NG_PUBLIC_HOME','document','useState','useRef','useEffect','NG_ACCOMMODATION_HREF','EditableImage','LanguageSelector','WhatsAppLink',js+'\nreturn HeaderNavbar;');
}
function render(renderer,lang) {
 const Header=renderer(React,true,{documentElement:{lang}},()=>[true,()=>{}],React.useRef,()=>{},'/services/student-accommodation-malaysia/',
  ({src,alt,wrapperClassName,imgClassName})=>el('span',{className:wrapperClassName},el('img',{src,alt,className:imgClassName,width:44,height:44})),
  ()=>el('span',{'data-ng-language-slot':''}),
  ({message,children,className,target,rel})=>el('a',{href:'https://wa.me/601167701210?text='+encodeURIComponent(message),className,target,rel},children));
 const $=load(renderToStaticMarkup(el(Header,{onOpenPortal(){}})),null,false);
 const nav=$('nav#navbar'),drawer=$('#public-mobile-menu'),button=$('.ng-menu-button');
 if(nav.length!==1||drawer.length!==1||button.length!==1)throw Error('Homepage navigation shape changed');
 nav.removeClass('fixed ng-nav-scrolled').attr('aria-label','Main navigation');
 button.replaceWith(`<details class="ng-shared-mobile"><summary class="${escape(button.attr('class'))}" aria-label="Open menu"><i class="fa-solid fa-bars" aria-hidden="true"></i></summary></details>`);
 $('.ng-shared-mobile').append(drawer);
 const fallbacks={'Browse Programs':'/programmes/find/','Student Login':'/student','Agent Login':'/agent'};
 drawer.find('button').each((_,node)=>{
  const item=$(node),href=fallbacks[item.text().trim()];
  if(!href)throw Error('New mobile header control has no link');
  item.replaceWith(`<a class="${escape(item.attr('class'))} ng-shared-mobile-action" href="${href}"${item.text().trim()==='Browse Programs'?' data-ng-home-finder':''}>${escape(item.text().trim())}</a>`);
 });
 const offHome={'#home':homes[lang]};
 nav.find('a[href^="#"]').each((_,node)=>{const a=$(node),href=a.attr('href');a.attr('href',offHome[href]||homes[lang]+href);});
 $('[data-ng-language-slot]').replaceWith(language(lang,{}));
 return `<header id="${prefix}" class="ng-market" data-site-header>${$.html()}</header>`;
}
async function generate(html,source){
 const renderer=createRenderer(source);
 const variants=Object.fromEntries(Object.keys(languages).map(lang=>[lang,render(renderer,lang)]));
 fs.writeFileSync(path.join(root,'programmes/site-assets/header-fragments.json'),JSON.stringify(variants));
 const input=[...html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi)].map(m=>m[1]).join('\n');
 const sheet=postcss.parse(input);
 sheet.walkRules(rule=>{
  const relevant=postcss.list.comma(rule.selector).filter(s=>/\.ng-market-nav\b|\.ng-language-panel\b/.test(s));
  if(relevant.length)rule.selector=relevant.join(',');else rule.remove();
 });
 sheet.walkAtRules(rule=>{if(!rule.nodes?.length||rule.name==='font-face'||/keyframes$/.test(rule.name))rule.remove();});
 const base=`#${prefix}{position:sticky;top:0;z-index:70;font-family:var(--nz-font,NextGenz,Montserrat,Arial,sans-serif);line-height:1.5}#${prefix},#${prefix} *{box-sizing:border-box;border-style:solid;border-width:0}#${prefix} a{text-decoration:none}#${prefix} .ng-brand img{display:block;max-width:100%}#${prefix} .ng-brand .font-heading{font-family:inherit!important}#${prefix} summary{list-style:none}#${prefix} summary::-webkit-details-marker{display:none}#${prefix} summary:not([open]){cursor:pointer}#${prefix} .ng-shared-mobile .ng-mobile-drawer{position:absolute;inset-inline:0;inset-block-start:100%;top:100%;background:#0a1633}#${prefix} .ng-shared-mobile-action{display:block;text-align:center}#${prefix} .ng-shared-language .ng-language-panel{inset-inline-end:0}#${prefix} .ng-shared-language [aria-current]{color:#E8C989;font-weight:800}#${prefix} .ng-shared-language>summary:focus-visible,#${prefix} .ng-shared-mobile>summary:focus-visible{outline:2px solid #E8C989;outline-offset:3px}`;
 const r=await postcss([tailwind({content:[{raw:Object.values(variants).join(''),extension:'html'}],important:'#'+prefix,corePlugins:{preflight:false}})]).process('@tailwind utilities;',{from:undefined});
 // The homepage CSS itself wins over Tailwind utilities on the homepage.
 // Our scoped static utilities have stronger specificity: preserve the same
 // desktop grid, widths and contrast explicitly against legacy page CSS.
 const parity=`
#${prefix} #navbar .ng-desktop-nav>a:not([href="/shop/"]){color:rgba(255,255,255,.8)!important}
#${prefix} #navbar .ng-desktop-nav>a[href="/shop/"]{color:#C5A059!important}
#${prefix} #navbar .ng-desktop-nav>a:hover{color:#C5A059!important}
#${prefix} #navbar .ng-desktop-nav a,#${prefix} #navbar .ng-desktop-dropdown>summary{white-space:nowrap;overflow-wrap:normal;word-break:normal}
#${prefix} #navbar .ng-desktop-dropdown>div>a{color:#F7EBD9!important}
#${prefix} #navbar .ng-desktop-dropdown>div>a:is(:hover,:focus-visible){color:#0F1F38!important}
@media(min-width:1024px){
 #${prefix} #navbar .ng-nav-frame{max-width:96rem!important;padding-inline:clamp(1rem,2vw,2rem)!important}
 #${prefix} #navbar .ng-nav-shell{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto;column-gap:clamp(15px,1.4vw,24px)!important}
 #${prefix} #navbar .ng-desktop-nav{justify-content:center}
 #${prefix} #navbar .ng-nav-actions{gap:clamp(10px,1vw,16px)!important}
}
@media(min-width:1024px) and (max-width:1199px){
 #${prefix} #navbar .ng-nav-shell>.ng-brand>span{font-size:.875rem!important}
 #${prefix} #navbar .ng-nav-actions :is(.ng-nav-program-btn,.ng-nav-cta){padding-inline:.65rem!important;min-height:44px}
 #${prefix} #navbar .ng-nav-actions .ng-nav-language-current,#${prefix} #navbar .ng-nav-actions .ng-nav-cta>i{display:none!important}
}
`;
 const stable=`
@font-face{font-family:NextGenzNavigation;src:url('/assets/fonts/montserrat-latin.woff2') format('woff2');font-style:normal;font-weight:100 900;font-display:swap}
#${prefix}{font:400 16px/1.5 NextGenzNavigation,"Noto Sans Arabic","Noto Sans SC",Arial,sans-serif!important}
#${prefix}[data-ng-home-header]{position:fixed;inset:0 0 auto}
html[data-ng-public-home] #root #navbar{display:none!important}
#${prefix} #navbar{position:relative!important;box-sizing:border-box;background:#0d1731!important;border-bottom:1px solid #c5a05940!important;backdrop-filter:none!important;font:inherit!important;transition:none!important;margin:0}
#${prefix} #navbar .ng-nav-shell{height:72px;min-height:72px}
#${prefix} #navbar .ng-brand{flex:none;gap:8px!important}
#${prefix} #navbar .ng-brand>span:first-child{width:44px!important;height:44px!important;flex:none;display:block}
#${prefix} #navbar .ng-brand img{display:block;width:100%!important;height:100%!important;object-fit:contain;max-width:none}
#${prefix} #navbar .ng-brand>span:last-child{font-family:inherit!important;line-height:1!important;white-space:nowrap;overflow-wrap:normal;word-break:normal}
#${prefix} #navbar .ng-nav-cta:hover{transform:none!important}
#${prefix} #navbar .ng-auto-languages{border-top:1px solid #c5a05955;padding:.4rem .75rem;color:#e8c989;font-size:.68rem}
#${prefix} #navbar .ng-auto-languages button{display:block;width:100%;padding:.35rem .25rem;background:transparent;text-align:start;color:#f0e3d2;cursor:pointer;font:inherit}
#${prefix} #navbar .ng-auto-languages button:is(:hover,:focus-visible){color:#e8c989;text-decoration:underline}
@media(max-width:767px){
 #${prefix} #navbar .ng-nav-shell{height:65px;min-height:65px}
 #${prefix} #navbar .ng-brand>span:first-child{width:38px!important;height:38px!important}
}
@media(max-width:390px){#${prefix} #navbar .ng-brand>span:last-child{font-size:11px!important}}
/* Keep the browser's old paint until the next public document is ready.
   Swap the page in place, without animating either the content or header. */
@view-transition{navigation:auto}
html:has(>body>#ng-shared-header){scrollbar-gutter:stable}
#ng-shared-header{view-transition-name:nextgenz-public-header}
::view-transition-group(root),::view-transition-group(nextgenz-public-header){animation:none}
::view-transition-old(root),::view-transition-old(nextgenz-public-header){
 animation:none;opacity:0;mix-blend-mode:normal
}
::view-transition-new(root),::view-transition-new(nextgenz-public-header){
 animation:none;opacity:1;mix-blend-mode:normal
}

`;
 fs.writeFileSync(path.join(root,'assets/nextgenz-shared-header.css'),base+'\n'+r.css+'\n'+sheet.toString()+'\n'+parity+'\n'+stable);
}
function get(lang,alternates,home=false){
 const variants=require('../../programmes/site-assets/header-fragments.json'),$=load(variants[lang]||variants.en,null,false);
 if(home){
  $('header[data-site-header]').attr('data-ng-home-header','');
  const path=homes[lang]||'/';
  $('.ng-brand').attr('href','#home');
  $('#navbar a[href]').each((_,node)=>{
   const a=$(node),href=a.attr('href');
   if(href.startsWith(path+'#'))a.attr('href',href.slice(path.length));
  });
 }
 $('.ng-shared-language').replaceWith(language(Object.hasOwn(languages,lang)?lang:'en',alternates,home));return $.html();
}
module.exports={generate,get,language};
