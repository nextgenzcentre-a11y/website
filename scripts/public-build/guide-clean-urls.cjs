// Publish only these guides at clean, season-specific URLs; leave the rest of
// the static catalogue alone. Run after every HTML/sitemap generator.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const routes = new Map();
for (const locale of ['', 'ar/', 'zh/']) {
  routes.set(`/guides/${locale}english-courses-in-malaysia.html`, `/guides/${locale}english-courses-in-malaysia/`);
  routes.set(`/guides/${locale}summer-winter-camps-malaysia.html`, `/guides/${locale}winter-camp-malaysia/`);
}
const {extraCampLocales,sourcePath,cleanPath}=require('./winter-camp-locales.cjs');
for(const code of extraCampLocales)routes.set(sourcePath(code),cleanPath(code));
routes.set('/guides/english-summer-camp-malaysia.html', '/guides/summer-camp-malaysia/');
const matcher = new RegExp([...routes.keys()].map(key => key.replaceAll('.', '\\.')).join('|'), 'g');
const replace = str => str.replace(matcher, old => routes.get(old));
function rewrite(dir) {
  for (const file of fs.readdirSync(dir, {withFileTypes: true})) {
    if (file.name.startsWith('.') || ['node_modules','assets','scripts'].includes(file.name)) continue;
    const full = path.join(dir, file.name);
    if (file.isDirectory()) rewrite(full);
    else if (/\.(?:html|xml)$/.test(file.name)) {
      const original = fs.readFileSync(full, 'utf8');
      const updated = replace(original);
      if (updated !== original) fs.writeFileSync(full, updated);
    }
  }
}
rewrite(root);
for (const [old, clean] of routes) {
  const dir = path.join(root, clean.slice(1));
  fs.mkdirSync(dir, {recursive:true});
  fs.renameSync(path.join(root, old.slice(1)), path.join(dir, 'index.html'));
}
console.log(`[guide-clean-urls] Published ${routes.size} clean guide routes`);
