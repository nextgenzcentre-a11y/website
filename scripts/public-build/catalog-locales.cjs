// Localize catalogue text at build time. Links, external scripts and structured data keep
// their original addresses and identifiers. Every translation is keyed to its source.
const fs = require('node:fs');
const path = require('node:path');
const terms = require('./catalog-locales-terms.json');
const patterns = require('./catalog-locales-copy.json');
const dictionary = new Map(terms.map(([source, ar, zh]) => [source, {ar, zh}]));
const messages = new Map(patterns.map(([source, ar, zh]) => [source, {ar, zh}]));
const reviewLedger = require('../../programmes/catalogue-review-pilot.json');
for(const group of Object.values(reviewLedger)) for(const rec of Object.values(group)) for(const key of ['fee','intake','estimate']) if(rec[key]) messages.set(rec[key].en,rec[key]);
const byLength = [...dictionary.keys()].sort((a, b) => b.length - a.length);
const escapedTerms = byLength.map(value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const termPattern = new RegExp('(?<![A-Za-z0-9])(?:' + escapedTerms.join('|') + ')(?![A-Za-z0-9])', 'g');
const numberPattern = /(?<![A-Za-z0-9])[0-9]+(?:[,.][0-9]+)*(?![A-Za-z0-9])/g;
const placeholder = /QX[A-Z][A-Z]/g;
const localScripts = {ar: /[\u0600-\u06ff]/, zh: /[\u3400-\u9fff]/};
const cache = {ar: new Map(), zh: new Map()};
const baseDirectory = path.resolve(__dirname, '../..');
const finder = require('../../programmes/finder-links.json');
const degreeByRoute = new Map(Object.entries(finder).flatMap(([code, awards]) =>
  Object.entries(awards).map(([award, url]) => [url, {award, code}])));

function languageCode(lang) {
  return String(lang || '').toLowerCase().split('-')[0];
}

function normalize(value) {
  return value.trim().replace(/\s+/gu, ' ')
    .replace(/(?:وفق الدليل|目录参考) tuition amounts/g, 'Finder-listed tuition amounts')
    .replace(/(?:وفق الدليل|目录参考) (USD|MYR)/g, 'Finder-listed $1');
}

function translateText(source, language) {
  const lang = languageCode(language);
  if (!cache[lang] || !source || !/[a-z]/i.test(source)) return source;
  const key = normalize(source);
  if (cache[lang].has(key)) return cache[lang].get(key);
  let translated = dictionary.get(key)?.[lang] || messages.get(key)?.[lang];
  if (translated === undefined) {
    const values = [];
    const protect = value => {
      const i = values.length;
      values.push(dictionary.get(value)?.[lang] || value);
      return 'QX' + String.fromCharCode(65 + Math.floor(i / 26), 65 + i % 26);
    };
    const skeleton = key.replace(termPattern, protect).replace(numberPattern, protect);
    const text = messages.get(skeleton)?.[lang] || skeleton;
    translated = text.replace(placeholder, token => values[(token.charCodeAt(2) - 65) * 26 + token.charCodeAt(3) - 65] ?? token);
  }
  if (lang === 'ar') translated = translated.replace(/جامعة (?:جامعة|الجامعة)/gu, match => match.slice(6));
  cache[lang].set(key, translated);
  return translated;
}

const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', middot: '·', rarr: '→'};
function decode(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (original, name) => {
    if (!name.startsWith('#')) return entities[name] ?? original;
    const n = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : original;
  });
}
function escape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function attribute(value) {
  return escape(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function localizeHtml(html, language) {
  const lang = languageCode(language);
  if (!cache[lang]) return html;
  const sourceUrl = html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="https?:\/\/[^/"]+([^"#?]+)"/i)?.[1];
  const degree = degreeByRoute.get(sourceUrl?.replace(/^\/programmes\/(?:ar|zh)\//, '/programmes/'));
  const award = degree && translateText(degree.award, lang);
  const title = degree && award + ' · ' + degree.code + ' | NextGenz Centre';
  function translateNode(value) {
    const before = decode(value).trim();
    if (!before) return value;
    const translated = translateText(before, lang);
    return translated === before ? value : value.replace(/\S[\s\S]*\S|\S/u, () => escape(translated));
  }
  function patchTag(tag) {
    if (/^<meta\s/i.test(tag)) {
      if (!/\b(?:property|name)=["'](?:description|og:(?:title|description)|twitter:(?:title|description))["']/i.test(tag)) return tag;
      return tag.replace(/\bcontent=(["'])([\s\S]*?)\1/i, (all, quote, raw) => {
        const value = title && /(?:og|twitter):title/.test(tag) ? title : translateText(decode(raw), lang);
        return 'content=' + quote + attribute(value) + quote;
      });
    }
    return tag.replace(/\b(alt|aria-label|title|placeholder)=(["'])([\s\S]*?)\2/gi, (all,k,q,raw) => {
      const decoded = decode(raw);
      const translated = translateText(decoded, lang);
      return translated === decoded ? all : k + '=' + q + attribute(translated) + q;
    });
  }
  // Catalogue keyword filters are static on university pages. Index both forms at render time.
  function searchableRow(tag) {
    return tag.replace(/\bdata-title="([^"]*)"/, (all, value) => {
      const decoded = decode(value);
      const local = dictionary.get(decoded)?.[lang] || searchTerms.get(decoded.toLowerCase())?.[lang];
      return !local || decoded.includes(local) ? all : 'data-title="' + attribute(decoded + ' ' + local.toLowerCase()) + '"';
    });
  }
  const updated = html.replace(/<title>([\s\S]*?)<\/title>|<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>|<main\b[^>]*>[\s\S]*?<\/main>/gi, (part, oldTitle) => {
    if (oldTitle !== undefined) return '<title>' + (title ? escape(title) : translateNode(oldTitle)) + '</title>';
    if (/^<meta\b/i.test(part)) return patchTag(part);
    return part
      .replace(/<p\b[^>]*class="ng-language-context-notice"[^>]*>[\s\S]*?<\/p>/g, '')
      .replace(/<bdi\b[^>]*data-original-award[^>]*>[\s\S]*?<\/bdi>|<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script\s*>|<style\b[\s\S]*?<\/style\s*>|<(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/gi, token => {
        if (!token.startsWith('<')) return translateNode(token);
        if (/^<(?:script|style|!)/i.test(token)||/^<bdi\b[^>]*data-original-award/i.test(token)) return token;
        return searchableRow(patchTag(token));
      })
      .replace(/<(p|li|h[1-6]|dt|dd)(\s[^>]*?) lang="en" dir="ltr"([^>]*)>([\s\S]*?)<\/\1>/gi, (whole, el, pre, post, body) => {
        return localScripts[lang].test(body.replace(/<[^>]*>/g, '')) ? '<'+el+pre+post+'>'+body+'</'+el+'>' : whole;
      });
  });
  return updated;
}
const searchTerms = new Map([...dictionary.entries()].map(([source,row]) => [source.toLowerCase(),row]));
function writeSearchIndexes(root = baseDirectory) {
  for (const lang of ['ar','zh']) {
    const labels = Object.fromEntries([...dictionary].map(([source, row]) => [source, row[lang]]));
    fs.writeFileSync(path.join(root, 'programmes/site-assets/search-labels-'+lang+'.json'), JSON.stringify(labels));
  }
}
module.exports = {translateText, localizeHtml, writeSearchIndexes};
