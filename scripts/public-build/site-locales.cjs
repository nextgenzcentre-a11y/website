// Translate public text and accessibility labels at build time. Link to real language
// editions. Keep external URLs and identifiers stable when localizing homepage metadata.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const {editions,asianEditions,homeAlternates} = require('./edition-config.cjs');
const tables = new Map();
for (const file of fs.readdirSync(path.join(root, 'scripts/site-locales')).sort()) {
  if (!file.endsWith('.tsv')) continue;
  const rows = fs.readFileSync(path.join(root, 'scripts/site-locales', file), 'utf8').trimEnd().split(/\r?\n/);
  const columns = rows.shift().split('\t');
  if (columns.join(',') !== 'en,ar,zh,fr,ms') throw Error('Unexpected language columns in '+file);
  for (const [i,row] of rows.entries()) {
    if (!row.trim()) continue;
    const values = row.split('\t');
    if (values.length !== columns.length || values.some(value => !value)) throw Error('Incomplete translations at '+file+':'+(i+2));
    if (tables.has(values[0])) throw Error('Duplicate English key in '+file+': '+values[0]);
    tables.set(values[0], Object.fromEntries(columns.map((key,j) => [key, values[j]])));
  }
}
// Independent locale files retain the exact keys and interpolation tokens.
const placeholders = value => [...value.matchAll(/\{[a-zA-Z]+\}/g)].map(m=>m[0]).sort().join(',');
for (const code of asianEditions) {
  const file = path.join(root,'scripts/site-locales-asia',code+'.tsv');
  const rows = fs.readFileSync(file,'utf8').trimEnd().split(/\r?\n/);
  if (rows.shift() !== 'en\t'+code) throw Error('Invalid edition header: '+code);
  const seen = new Set();
  for (const [i,line] of rows.entries()) {
    const parts=line.split('\t'), [source,copy]=parts;
    if (parts.length!==2||!copy?.trim()||!tables.has(source)||seen.has(source)||placeholders(source)!==placeholders(copy)) {
      throw Error('Invalid translation in '+code+'.tsv on line '+(i+2)+' for '+source);
    }
    seen.add(source);
    tables.get(source)[code]=copy;
  }
  if(seen.size!==tables.size) throw Error('Incomplete translation: '+code+' '+seen.size+'/'+tables.size);
}
const escapeText = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const escapeAttr = value => escapeText(value).replaceAll('"','&quot;').replaceAll("'","&#39;");
const entities = {amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:'\u00a0', rarr:'→', larr:'←', hellip:'…', rsquo:'’', lsquo:'‘', ndash:'–', mdash:'—', middot:'·', copy:'©'};
function decode(value) {
  return value.replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (raw, key) => {
    if (key[0] !== '#') return entities[key] ?? raw;
    const cp = key[1].toLowerCase()==='x' ? Number.parseInt(key.slice(2),16) : Number(key.slice(1));
    return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : raw;
  });
}
function normalLang(lang) { return (lang || 'en').toLowerCase().split('-')[0]; }
function label(english, lang) {
  const l = normalLang(lang);
  const found = tables.get(english);
  if (found && found[l]) return found[l];
  const copyright = /^©\s*(\d{4})\s+NEXTGENZ CENTRE\. All rights reserved\.$/i.exec(english);
  if (copyright && tables.has('All rights reserved.') && editions[l]) {
    return '© '+copyright[1]+' NEXTGENZ CENTRE. '+tables.get('All rights reserved.')[l];
  }
  return english;
}
function get(tag,name) {
  const match = tag.match(new RegExp('\\s'+name+'\\s*=\\s*(["\'])([\\s\\S]*?)\\1', 'i'));
  return match ? decode(match[2]) : '';
}
function attribute(tag,name,value) {
  const rx = new RegExp('\\s'+name+'\\s*=\\s*(["\'])([\\s\\S]*?)\\1','i');
  const replacement = ' '+name+'="'+escapeAttr(value)+'"';
  return rx.test(tag) ? tag.replace(rx, () => replacement) : tag.replace(/\s*\/?>(?=$)/, close => replacement+close);
}
function pageUrl(value) {
  if (!value || value.startsWith('//')) return '';
  try {
    const u = new URL(value, 'https://www.nextgenzcentre.space');
    return u.origin === 'https://www.nextgenzcentre.space' ? u.pathname+u.search+u.hash : '';
  } catch { return ''; }
}
function alternates(head) {
  const langs = new Map();
  for (const [tag] of head.matchAll(/<link\b[^>]*>/gi)) {
    if (get(tag,'rel').toLowerCase() !== 'alternate') continue;
    const code=normalLang(get(tag,'hreflang'));
    const url=pageUrl(get(tag,'href'));
    if (url && editions[code]) langs.set(code,url);
  }
  return langs;
}
function linksFor(langs, selected) {
  return Object.entries(editions).filter(([code]) => langs.has(code)).map(([code, lang]) =>
    '<a href="'+escapeAttr(langs.get(code))+'" hreflang="'+lang.tag+'" lang="'+lang.tag+'"'+
      (code === selected ? ' aria-current="page"':'')+'>'+lang.name+'</a>'
  ).join('');
}
function editionHeader(raw, pageLanguages, lang) {
  if (pageLanguages.size<2) return raw;
  return raw.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i, header => {
    const menu=linksFor(pageLanguages,lang);
    return header
      .replace(/(<div\b[^>]*class="(?:ng-brand-language-list|ng-mobile-lang)"[^>]*>)[\s\S]*?(<\/div>)/g, (_,open,close)=>open+menu+close)
      .replace(/(<details\b[^>]*class="ng-brand-language"[^>]*>\s*<summary\b[^>]*>)[^<]*/i, (_,open)=>open+editions[lang].name);
  });
}
const editionFiles=new Map();
function exists(href) {
  if (!editionFiles.has(href)) {
    const file = path.join(root,href,href.endsWith('/') ? 'index.html' : '');
    editionFiles.set(href,fs.existsSync(file));
  }
  return editionFiles.get(href);
}
function localDestination(href, lang) {
  if (lang==='en' || !href.startsWith('/') || href.startsWith('//')) return href;
  const [pathname] = href.split(/[?#]/);
  const suffix = href.slice(pathname.length);
  if (pathname==='/' || pathname==='/index.html') {
    if (/^\?open=admin(?:[&#]|$)/.test(suffix)) return '/portal-app.html'+suffix;
    const registration=suffix.match(/^#\/?(registerasstudent|registerasagent|studentportal|agentportal|registerstudent|registeragent|student|agent)$/i);
    if (registration) return '/'+registration[1];
    return '/'+lang+'/'+suffix;
  }
  if (pathname==='/services/free-university-placement-malaysia.html') return '/'+lang+'/free-university-placement-malaysia.html'+suffix;
  if ((lang!=='en' && editions[lang]) &&
      /^\/guides\/(?:winter-camp-malaysia|summer-winter-camps-malaysia)(?:\.html|\/)?$/.test(pathname)) {
    return '/guides/'+lang+'/winter-camp-malaysia/'+suffix;
  }
  if (['/guides/summer-camp-malaysia/','/guides/english-summer-camp-malaysia.html'].includes(pathname)) return '/guides/'+lang+'/summer-camp-malaysia/'+suffix;
  if (pathname==='/guides/how-to-study-in-malaysia.html') return '/'+lang+'/study-in-malaysia.html'+suffix;
  if (lang!=='ar' && lang!=='zh') return href;
  if (pathname==='/guides/') return '/'+lang+'/study-in-malaysia.html'+suffix;
  if (pathname.startsWith('/programmes/') && !/^\/programmes\/(ar|zh)\//.test(pathname)) {
    const alt=pathname.replace('/programmes/','/programmes/'+lang+'/');
    if (exists(alt)) return alt+suffix;
  }
  return href;
}
function localize(html, lang, pathname='') {
  lang=normalLang(lang);
  if (!editions[lang]) return html;
  html=editionHeader(html, alternates(html.slice(0,html.indexOf('</head>')+7)), lang);
  if (lang==='en') return html;
  html=html.replace('<h1>Study in <strong>Malaysia</strong></h1>', () => {
    const message=label('Study in {destination}',lang).split('{destination}');
    return '<h1>'+escapeText(message[0])+'<strong>'+escapeText(label('Malaysia',lang))+'</strong>'+escapeText(message[1])+'</h1>';
  });
  if (lang==='ar') {
    html=html.replace(/<html\b[^>]*>/i, tag=>attribute(tag,'dir','rtl'))
             .replace(/<header\b[^>]*>/i, tag=>attribute(tag,'dir','rtl'))
             .replace(/<span class="ng-brand-wordmark">/g,'<span class="ng-brand-wordmark" dir="ltr">');
  }
  if (Object.values(homeAlternates).includes(pathname)) {
    html=html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (_,open,body,close)=>{
      const doc=JSON.parse(body);
      // A shared organization and website keep one identity across all editions.
      const payload=JSON.stringify(doc, (key,value)=>{
        if (typeof value==='string' && ['name','headline','description','contactType','text'].includes(key)) return label(value,lang);
        return value;
      }).replaceAll('<','\\u003c');
      return open+payload+close;
    });
  }
  // Skip scripts, styles and SVG so replacements only affect HTML labels.
  const tokens=/<bdi\b[^>]*data-original-award[^>]*>[\s\S]*?<\/bdi>|<(?:script|style|svg)\b[^>]*>[\s\S]*?<\/(?:script|style|svg)>|<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')+>|[^<]+|</gi;
  return html.replace(tokens, token=>{
    if (token.startsWith('<!--') || /^<(?:script|style|svg)\b/i.test(token) || /^<bdi\b[^>]*data-original-award/i.test(token)) return token;
    if (token.startsWith('<')) {
      if (!/^<[a-z]/i.test(token)) return token;
      const attrs= / (?:alt|title|aria-label|placeholder|aria-description)=/i.test(token) ? ['alt','title','aria-label','placeholder','aria-description'] : [];
      if (/^<meta\b/i.test(token) && /^(?:description|og:(?:title|description|image:alt)|twitter:(?:title|description|image:alt))$/.test(get(token,'name')||get(token,'property'))) attrs.push('content');
      for (const a of attrs) {
        const original=get(token,a);
        if (!original) continue;
        const key = original.replace(/\s+/g,' ').trim();
        const localized = label(key,lang);
        if (key!==localized) token=attribute(token,a,localized);
      }
      if (/^<a\b/i.test(token) && !get(token,'lang') && !get(token,'hreflang') && !get(token,'data-edition')) {
        const href=get(token,'href'), localized=localDestination(href,lang);
        if (href!==localized) token=attribute(token,'href',localized);
        if (lang==='ar' && /^(?:tel:|mailto:)/.test(href)) token=attribute(token,'dir','ltr');
      }
      return token;
    }
    const source=decode(token).trim().replace(/\s+/g,' ');
    const text=label(source,lang);
    return source && source!==text ? token.replace(/\S[\s\S]*?\S(?=\s*$)|\S(?=\s*$)/,()=>escapeText(text)) : token;
  });
}
function browserLabels(lang) {
  return Object.fromEntries([...tables].map(([key, copies]) => [key, copies[lang] || key]));
}
module.exports={label, localize, browserLabels};
