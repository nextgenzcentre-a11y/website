'use strict';
// Run after guide-clean-urls, against the deployable files.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {load} = require('cheerio');
const {campLocales,cleanPath} = require('./winter-camp-locales.cjs');
const root = path.resolve(__dirname,'../..');
const route = lang => lang==='en-LK' ? '/guides/winter-camp-malaysia-from-sri-lanka.html' : cleanPath(lang)+'index.html';
const read = lang => load(fs.readFileSync(path.join(root,route(lang)),'utf8'));
assert.doesNotMatch(read('ar')('style').text(),/\.wc-scene[^{}]*\{[^}]*scale\s*:\s*-/i,'Arabic winter artwork must keep its original orientation');
const en = read('en');
const {editions}=require('./edition-config.cjs');
assert.deepEqual([...campLocales].sort(),Object.keys(editions).sort(),'Every homepage must have a camp edition');
for(const lang of Object.keys(editions)){
  assert.equal(read(lang)("style#wc-static-banner").length,lang==="ar"?1:0,lang+" static banner scope");
  const home=load(fs.readFileSync(path.join(root,lang==='en'?'':lang,'index.html'),'utf8'));
  const menus=home('header a[href*="winter-camp-malaysia/"]');
  assert(menus.length>=2,lang+' desktop and mobile camp links');
  menus.add(home('.ng-home-winter-entry')).each((_,a)=>assert.equal(home(a).attr('href'),cleanPath(lang),lang+' homepage link'));
  if(lang!=='en')assert.equal(JSON.parse(home('#ng-shared-home-dictionary').text()).campPath,cleanPath(lang));
}
const list = ($,selector,attr) => $(selector).toArray().map(el=>attr ? $(el).attr(attr) : $(el).text().trim());
const required = {
  '.wc-hero picture':1,'.wc-jump a':3,'.wc-booking-card':3,'.wc-booking-card dd':12,
  '.wc-price tbody tr':4,'.wc-price tbody td':12,'#camp-study .wc-study-art':1,
  '.wc-skills li':4,'.wc-day time':7,'#camp-experience .wc-activity img':3,
  '.wc-booking-itinerary summary':1,'#camp-stays .wc-stay img':2,'.wc-stay-links a':4,
  '.wc-faq details summary':4,'.wc-close a[href^="https://wa.me/"]':1,
  'script[src*="/winter-camp/motion.js"]':1,'[data-winter-comic]':1
};
for (const lang of [...campLocales,'en-LK']) {
  const $ = read(lang);
  const check = (actual,expected,label)=>assert.deepEqual(actual,expected,lang+' '+label);
  for (const [selector,n] of Object.entries(required)) check($(selector).length,n,selector);
  for (const [selector,attr] of [['.wc>section','aria-labelledby'],['.wc img','src'],
    ['.wc source','srcset'],['.wc-price td'],['.wc-booking-price bdi'],['.wc-stay-links a','href']]) {
    check(list($,selector,attr),list(en,selector,attr),selector);
  }
  for (const href of list($,'.wc a[href^="#"]','href')) check($(href).length,1,href);
  for (const src of [...list($,'.wc img','src'),...list($,'.wc a[href^="/"]','href')]) {
    const url = new URL(src,'https://www.nextgenzcentre.space');
    check(fs.existsSync(path.join(root,url.pathname)),true,src);
  }
  check($('html').attr('lang').split('-')[0],lang.split('-')[0],'document language');
  if(lang==='ar') check($('html').attr('dir'),'rtl','direction');
  const canonical = $('link[rel=canonical]').attr('href');
  check(canonical,'https://www.nextgenzcentre.space'+route(lang).replace(/index[.]html$/,''),'canonical');
  for (const target of campLocales) {
    const code=target==='zh'?'zh-Hans':target;
    check($('link[hreflang="'+code+'"]').attr('href'),'https://www.nextgenzcentre.space'+cleanPath(target),code);
  }
  for(const selector of ['title','h1','.wc h2','.wc h3','.wc summary','.wc dd','.wc a']){
    for(const text of list($,selector)) assert(text && !/undefined|null/.test(text),lang+' '+selector);
  }
}
console.log('Winter camp parity passed for '+campLocales.join(', '));
