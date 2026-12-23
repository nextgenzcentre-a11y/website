// The public React landing document is the single layout source. Local editions
// retain their translated indexable fallback, canonical, hreflang and schema.
const {load}=require('cheerio');
const {cleanPath}=require('./winter-camp-locales.cjs');
const {browserLabels}=require('./site-locales.cjs');
const {editions}=require('./edition-config.cjs');
const tagNames=Object.fromEntries(Object.entries(editions).filter(([code])=>code!=='en').map(([code,entry])=>[code,entry.tag]));
const textBlock=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const publicLocales=new Set(Object.keys(tagNames));

function sharedHome(landingDocument, localFallback, lang, availablePaths) {
  if (!publicLocales.has(lang)) throw Error('Unsupported homepage language '+lang);
  const $=load(landingDocument), localized=load(localFallback);
  $('html').attr('lang',tagNames[lang]).attr('dir',lang==='ar'?'rtl':'ltr').attr('data-ng-home-locale',lang);
  const metadata='title, meta[name="description"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"], link[hreflang], script[type="application/ld+json"]';
  $('head').find(metadata).remove();
  $('head').append(localized('head').find(metadata).toString());
  // The crawler/no-JS view is still authored in each local language.
  $('#root').html(localized('body').html());
  // Do not auto-translate the layout with a third-party widget on supported editions.
  $('script').filter((_,el)=>($(el).attr('src')||'').includes('translate.google.com/translate_a/') ||
    (!$(el).attr('src')&&($(el).html()||'').includes('window.googleTranslateElementInit ='))).remove();
  $('script#nextgenz-visual-assets').each((_,el)=>{
    $(el).text($(el).text().replace(/"assets\//g,'"/assets/'));
  });
  $('[src],[href],[srcset]').each((_,el)=>{
    const node=$(el);
    for(const attr of ['src','href','srcset']){
      const value=node.attr(attr);
      if(value)node.attr(attr,value.replace(/(^|,\s*)(assets\/|programmes\/site-assets\/|favicon(?:\.ico|\.svg|\.png))/g,'$1/$2'));
    }
  });
  const localizedRoutes=Array.from(availablePaths).filter(p=>p.startsWith('/programmes/'+lang+'/'));
  const payload={version:1,lang,campPath:cleanPath(lang),labels:browserLabels(lang), routes:localizedRoutes};
  $('head').append('<script type="application/json" id="ng-shared-home-dictionary">'+textBlock(payload)+'</script>');
  $('head').append('<link rel="stylesheet" href="/assets/shared-home-locales.css?v=4"><script src="/assets/shared-home-locales.js?v=4" defer></script>');
  const output=$.html();
  if(!output.includes('data-ng-public-home') || !output.includes('/programmes/site-assets/public-app.js') ||
     /<script[^>]+src=["'][^"']*firebase-(?:app|auth|database)-compat\.js/i.test(output) ||
     !localized('head link[rel="canonical"]').attr('href').endsWith('/'+lang+'/')) throw Error('Shared locale isolation failed for '+lang);
  return output;
}
module.exports={sharedHome};
