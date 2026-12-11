// Preserve native originals; create smaller responsive WebP copies, never upscale.
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'../..');
const {artCopy}=require('./public-art-copy.cjs');
const publicAlts=(a={})=>Object.fromEntries(Object.entries(a).map(([lang,label])=>[lang,artCopy(label)]));
const generated='/assets/nextgenz-responsive';
const output=path.join(root,generated.slice(1));
const manifestPath=path.join(output,'manifest.json');
const uni=JSON.parse(fs.readFileSync(path.join(root,'assets/nextgenz-v8/university-heroes.json'),'utf8'));
// University carousel uses editorial illustrations independent of the larger route mastheads.
const cardArt=JSON.parse(fs.readFileSync(path.join(root,'assets/painted-signboard/university-card-art.json'),'utf8'));
const validatedCards={};
const supplementalCodes={TAYLOR:'Taylor',SUNWAY:'Sunway',MERITUS:'Meritus'};
for(const [code,entry] of Object.entries(cardArt)){
 if(uni[code]?.kind!=='illustration'&&!Object.hasOwn(supplementalCodes,code))continue;
 for(const source of [entry.src,...(entry.srcset||'').split(',').map(s=>s.trim().split(/\s+/)[0]).filter(Boolean)]){
  if(!source.startsWith('/assets/painted-signboard/')||!fs.existsSync(path.join(root,source.slice(1))))throw Error('Missing painted university card asset: '+source);
 }
 validatedCards[code]=entry;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=s=>'/'+String(s).replace(/^\/+/,'').split('?')[0];
async function prepare(){
 const sharp=require('../public-image-build/node_modules/sharp');
 fs.mkdirSync(output,{recursive:true});
 const map={};
 for(const [code,e] of Object.entries(uni)){
   map[e.src]=e;
   map['/assets/nextgenz-v7/universities/'+code.toLowerCase()+'.webp']=e;
 }
 for(const card of Object.values(validatedCards))map[card.src]=card;
 let images=0, variants=0;
 for(const dir of ['sections','centres','journal']){
  const folder=path.join(root,'assets/nextgenz-v7',dir);
  for(const f of fs.readdirSync(folder)){
   if(!/\.webp$/i.test(f)||/^hero(?:-|\.)/.test(f))continue;
   const local=path.join(folder,f);
   const info=await sharp(local).metadata();
   const w=info.width,h=info.height;
   if(!w||!h)throw Error('No image dimensions: '+local);
   const src='/assets/nextgenz-v7/'+dir+'/'+f, choices=[];
   for(const width of [480,768,1200]){
    if(width>=w)continue;
    const name=dir+'-'+f.slice(0,-5)+'-'+width+'.webp';
    await sharp(local).resize({width,withoutEnlargement:true}).webp({quality:86,effort:4}).toFile(path.join(output,name));
    choices.push(generated+'/'+name+' '+width+'w');variants++;
   }
   choices.push(src+' '+w+'w');
   map[src]={src,width:w,height:h,srcset:choices.join(', ')};
   images++;
  }
 }
 // Use the already-prepared homepage image, not a newly resampled master.
 map['/assets/nextgenz-v7/sections/hero.webp']={src:'/assets/nextgenz-v7/sections/hero.webp',width:2880,height:1350,srcset:'/assets/nextgenz-v7/sections/hero-mobile.webp 1280w, /assets/nextgenz-v7/sections/hero.webp 2880w'};
 fs.writeFileSync(manifestPath,JSON.stringify(map));
 const index=path.join(root,'index.html');
 let html=fs.readFileSync(index,'utf8');
 let matched=0;
 html=html.replace(/(<script\b[^>]*\bid="nextgenz-visual-assets"[^>]*>)([\s\S]*?)(<\/script>)/,(_m,start,raw,end)=>{
   const data=JSON.parse(raw);matched++;
   for(const code of Object.keys(data.visuals.uniCovers)){
    const e=uni[code.toUpperCase()];
    if(e)data.visuals.uniCovers[code]=validatedCards[code.toUpperCase()]?.src||e.src;
   }
   for(const [code,shortName] of Object.entries(supplementalCodes))if(validatedCards[code])data.visuals.uniCovers[shortName]=validatedCards[code].src;
   data.responsive=Object.fromEntries(Object.entries(map).filter(([k,v])=>k===v.src));
   data.universityMedia=Object.fromEntries([
     ...Object.entries(uni).map(([code,entry])=>[code,{...entry,alt:publicAlts(validatedCards[code]?.alt||entry.alt)}]),
     ...Object.keys(supplementalCodes).filter(code=>validatedCards[code]).map(code=>[code,{...validatedCards[code],alt:publicAlts(validatedCards[code].alt),kind:'illustration'}])
   ]);
   return start+JSON.stringify(data).replace(/</g,'\\u003c')+end;
 });
 if(matched!==1)throw Error('Homepage media configuration not found');
 fs.writeFileSync(index,html);
 console.log('Public image quality: '+images+' native section/gallery assets, '+variants+' new responsive files, '+Object.keys(validatedCards).length+' painted carousel card sources.');
}
function apply(){
 const map=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
 const link='<link rel="stylesheet" href="/assets/public-image-quality.css?v=20261202">';
 let pages=0,heroCount=0,otherCount=0,uniCount=0;
 function updateTag(tag,lang,hero){
  const src=tag.match(/\bsrc=(["'])(.*?)\1/i)?.[2];
  if(!src||!/^\/?assets\/nextgenz-v[78]\//.test(src))return tag;
  const k=key(src);
  const e=map[k]||map[k.toLowerCase()];
  if(!e||/\bsrcset\s*=/i.test(tag))return tag;
  let out=tag.replace(/\bsrc=(["'])(.*?)\1/i,'src="'+esc(e.src)+'"');
  out=out.replace(/\s(?:width|height|sizes|loading|decoding|fetchpriority)=(["']).*?\1/gi,'');
  if(e.alt){
   out=out.replace(/\salt=(["']).*?\1/i,'');
   out=out.replace(/\s*\/?>$/,' alt="'+esc(e.alt[lang]||e.alt.en)+'">');
   uniCount++;
  }
  const attrs=' srcset="'+esc(e.srcset)+'" sizes="'+(hero?'100vw':'(max-width: 760px) 100vw, 900px')+'" width="'+e.width+'" height="'+e.height+'" decoding="async" loading="'+(hero?'eager':'lazy')+'"'+(hero?' fetchpriority="high" data-ng-native-width="'+e.width+'"':'');
  if(hero)heroCount++;else otherCount++;
  return out.replace(/\s*\/?>$/,attrs+'>');
 }
 function process(file){
  let html=fs.readFileSync(file,'utf8');
  if(/id=["']app-source|firebase-auth|public-app\.js|<input[^>]+type=["']password/i.test(html))return;
  const lang=(html.match(/<html\b[^>]*\blang=["']([^"']+)/i)?.[1]||'en').split('-')[0];
  const original=html;
  html=html.replace(/<section\b[^>]*class="[^"]*\bhero\b[^"]*"[^>]*>[\s\S]*?<\/section>/gi,hero=>{
    if(!hero.includes('ng-hero-media')||hero.includes('ng-university-hd'))return hero;
    let changed=false;
    const result=hero.replace(/<img\b[^>]*>/gi,tag=>{const next=updateTag(tag,lang,true);changed ||= next!==tag;return next;});
    return changed?result.replace(/(<section\b[^>]*class="[^"]*\bhero\b)([^"]*")/i,'$1 ng-public-image-hd$2'):hero;
  });
  html=html.replace(/<img\b[^>]*>/gi,tag=>updateTag(tag,lang,false));
  if(html!==original){
   if(!html.includes(link))html=html.replace(/<\/head>/i,link+'</head>');
   fs.writeFileSync(file,html);pages++;
  }
 }
 function walk(dir){
  if(!fs.existsSync(dir))return;
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
   const f=path.join(dir,item.name);
   if(item.isDirectory())walk(f);
   else if(item.isFile()&&f.endsWith('.html'))process(f);
  }
 }
 for(const dir of ['programmes','guides','services','ar','zh','fr','ms'])walk(path.join(root,dir));
 for(const f of ['about-nextgenz-centre.html','why-malaysia.html'])if(fs.existsSync(path.join(root,f)))process(path.join(root,f));
 console.log('Public image quality applied: '+pages+' additional static pages, '+heroCount+' hero images, '+otherCount+' other images, '+uniCount+' legacy university image references upgraded.');
 if(pages<10||heroCount<10)throw Error('Unexpectedly low public image upgrade coverage');
}
if(process.argv[2]==='prepare')prepare().catch(e=>{console.error(e);process.exitCode=1;});
else if(process.argv[2]==='apply')apply();
else throw Error('Expected prepare or apply');
