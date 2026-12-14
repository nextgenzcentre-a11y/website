'use strict';
// A first-class website edition. Hreflang, menus and the build use one registry.
const editions = Object.freeze({
  en: {name:'English', tag:'en', flag:'🇬🇧'},
  ar: {name:'العربية', tag:'ar', flag:'🇸🇦'},
  zh: {name:'简体中文', tag:'zh-Hans', flag:'🇨🇳'},
  fr: {name:'Français', tag:'fr', flag:'🇫🇷'},
  ms: {name:'Bahasa Melayu', tag:'ms', flag:'🇲🇾'},
  ko: {name:'한국어', tag:'ko', flag:'🇰🇷'},
  ja: {name:'日本語', tag:'ja', flag:'🇯🇵'},
  kk: {name:'Қазақша', tag:'kk', flag:'🇰🇿'}
});
const asianEditions = Object.freeze(['ko','ja','kk']);
const homePath = lang => lang === 'en' ? '/' : '/'+lang+'/';
const homeAlternates = Object.freeze(Object.fromEntries(Object.keys(editions).map(lang=>[lang,homePath(lang)])));
module.exports={editions,asianEditions,homePath,homeAlternates};
