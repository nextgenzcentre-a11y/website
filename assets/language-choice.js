// Keep each URL crawlable and never guess-and-redirect. An explicit choice
// always overrides the IP suggestion; only the edition code is saved locally.
(() => {
  'use strict';
  const key = 'nextgenz-language';
  const dismissKey = 'nextgenz-language-suggestion-dismissed';
  const official = new Set(['en','ar','zh','fr','ms','ko','ja','kk']);
  const home = /^\/(?:index\.html|(?:ar|zh|fr|ms|ko|ja|kk)\/?)?$/.test(location.pathname);
  const source = location.pathname === '/' || location.pathname === '/index.html';
  const normalise = value => String(value || '').trim().toLowerCase().split('-')[0];
  const here = normalise(document.documentElement.lang);
  const read = (storage,k) => { try { return window[storage].getItem(k); } catch { return null; } };
  const write = (storage,k,v) => { try { window[storage].setItem(k,v); } catch {} };
  const clearTranslate = () => {
    try { sessionStorage.removeItem('ng-auto-language'); } catch {}
    if (/(^|\.)nextgenzcentre\.space$/.test(location.hostname))
      document.cookie = 'googtrans=; Max-Age=0; path=/; domain=nextgenzcentre.space';
    document.cookie = 'googtrans=; Max-Age=0; path=/;';
    document.cookie = 'googtrans=; Max-Age=0; path=/; domain='+location.hostname;
  };
  document.addEventListener('click',event => {
    const a=event.target.closest('a[lang],a[data-edition]');
    if (!a || !a.closest('[data-site-header], [data-edition-suggestion], .ng-brand-language, .ng-mobile-lang')) return;
    const code=normalise(a.lang || a.dataset.edition);
    if (official.has(code)) {
      write('localStorage',key,code);
      clearTranslate();
    }
  });
  // A direct locale URL has priority over IP; never prompt a visitor away from it.
  if (home && !source || here !== 'en' || location.search || (home && location.hash)) return;
  if (read('localStorage',key) || read('sessionStorage',dismissKey)) return;
  const text = {
    ko:['한국어로 보시겠어요?','한국어로 보기','닫기'],
    ja:['日本語で表示しますか？','日本語で見る','閉じる'],
    kk:['Сайтты қазақша көргіңіз келе ме?','Қазақша көру','Жабу'],
    ar:['هل تفضّل العربية؟','العرض بالعربية','إغلاق'],
    zh:['要用简体中文浏览吗？','查看简体中文版','关闭']
  };
  const homeTargets = {ko:'/ko/',ja:'/ja/',kk:'/kk/',ar:'/ar/',zh:'/zh/'};
  async function preferred() {
    let regional;
    if (source) {
      try {
        const response = await fetch('/api/language-region',{credentials:'omit',cache:'no-store'});
        if (response.ok) regional=(await response.json()).language;
      } catch {}
      if (['ko','ja','kk'].includes(regional)) return regional;
    }
    for (const language of navigator.languages || [navigator.language]) {
      const code=normalise(language);
      if (text[code]) return code;
      if (code==='en') break;
    }
    return regional;
  }
  preferred().then(lang => {
    if (!Object.hasOwn(text,lang) || read('localStorage',key) || read('sessionStorage',dismissKey)) return;
    const tag=lang==='zh'?'zh-Hans':lang;
    const alternate=[...document.querySelectorAll('link[rel="alternate"][hreflang]')].find(link=>normalise(link.hreflang)===lang);
    if (!source && !alternate) return;
    const [question,button,close] = text[lang];
    const box=document.createElement('aside');
    box.dataset.editionSuggestion='';box.lang=tag;box.dir=lang==='ar'?'rtl':'ltr';
    box.setAttribute('aria-label',question);
    const p=document.createElement('span');p.textContent=question;
    const a=document.createElement('a');a.lang=tag;a.href=alternate?.href||homeTargets[lang];a.textContent=button;
    const dismiss=document.createElement('button');dismiss.type='button';dismiss.setAttribute('aria-label',close);dismiss.textContent='×';
    dismiss.addEventListener('click',()=>{write('sessionStorage',dismissKey,'1');box.remove();});
    box.append(p,a,dismiss);
    if (source) document.body.append(box);
    else (document.querySelector('main')||document.body).prepend(box);
  });
})();
