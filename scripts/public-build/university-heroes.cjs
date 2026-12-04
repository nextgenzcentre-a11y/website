// Apply native-resolution responsive university artwork to static public catalogue pages.
// Run after the catalogue and ad build, so future regenerations cannot restore thumbnail heroes.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const media = JSON.parse(fs.readFileSync(path.join(root,'assets/nextgenz-v8/university-heroes.json'),'utf8'));
const css = '<link rel="stylesheet" href="/assets/university-heroes.css?v=20261202">';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const used=new Set();
let pages=0;
for(const [code, entry] of Object.entries(media)) {
  if(entry.width < 1600 || entry.height < 850) throw Error('Native source too small: '+code);
  for(const source of [entry.src,...entry.srcset.split(',').map(s=>s.trim().split(/\s+/)[0])]){
    if(!source.startsWith('/assets/nextgenz-v8/universities/') || !fs.existsSync(path.join(root,source.slice(1)))) throw Error('Missing university hero asset: '+source);
  }
}
function walk(dir) {
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,item.name);
    if(item.isDirectory()){walk(file);continue;}
    if(!item.isFile() || !file.endsWith('.html')) continue;
    const rel=path.relative(root,file).split(path.sep).join('/');
    if(!/^programmes\/(?:(?:ar|zh|fr|ms)\/)?(?:universities|courses)\//.test(rel)) continue;
    let html=fs.readFileSync(file,'utf8');
    const lang=(html.match(/<html\b[^>]*\blang=["']([^"']+)/i)?.[1]||'en').split('-')[0];
    let changed=false;
    html=html.replace(/<section\b[^>]*class="[^"]*\bhero\b[^"]*"[^>]*>[\s\S]*?<\/section>/i,hero=>{
      const updated=hero.replace(/<img\b[^>]*\bsrc="\/assets\/nextgenz-v7\/universities\/([A-Za-z0-9]+)\.webp"[^>]*>/i,(tag,raw)=>{
        const code=raw.toUpperCase(), entry=media[code];
        if(!entry) throw Error('No university artwork for '+code+' in '+rel);
        used.add(code);changed=true;
        const alt=entry.alt[lang]||entry.alt.en;
        return '<img src="'+esc(entry.src)+'" srcset="'+esc(entry.srcset)+'" sizes="(max-width: 760px) 100vw, 100vw" width="'+entry.width+'" height="'+entry.height+'" alt="'+esc(alt)+'" loading="eager" fetchpriority="high" decoding="async">';
      });
      return changed?updated.replace(/(<section\b[^>]*class="[^"]*\bhero\b)([^"]*")/i,'$1 ng-university-hd$2'):hero;
    });
    if(changed){
      if(!html.includes(css)) html=html.replace(/<\/head>/i,css+'</head>');
      fs.writeFileSync(file,html);pages++;
    }
  }
}
walk(path.join(root,'programmes'));
if(used.size!==Object.keys(media).length || pages<25) throw Error('Unexpected university image coverage: '+used.size+' of '+Object.keys(media).length+'; '+pages+' pages');
console.log('Responsive university heroes: '+used.size+' universities; '+pages+' pages; native source 1672px, mobile sizes 480/768/1200px.');
