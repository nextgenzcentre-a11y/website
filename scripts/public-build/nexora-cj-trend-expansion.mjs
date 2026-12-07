// Authorized NEXORA warehouse-stock replacement sourcing. No order/payment actions.
const guard='NEXORA_CJ_TREND_EXPANSION_20261207';
const base='https://developers.cjdropshipping.com/api2.0/v1';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const report=(data)=>console.log('[NEXORA-CJ] '+JSON.stringify(data));
let token;
async function cj(path,body){
 await sleep(1100);
 const headers={'Content-Type':'application/json'};
 if(token)headers['CJ-Access-Token']=token;
 let r;
 try{r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000),redirect:'error'})}catch{throw Error('CJ transport failure')}
 if(!r.ok)throw Error('CJ HTTP '+r.status);
 const j=await r.json();
 const stage=path.split('?')[0];
 const candidates=[j,j?.data,j?.result].filter(x=>x&&typeof x==='object'&&!Array.isArray(x));
 const envelope=candidates.find(x=>x.code!==undefined&&(x.data!==undefined||x.result===false||x.success===false))||j;
 const code=envelope.code;
 const explicitSuccess=envelope.result===true||envelope.success===true;
 const explicitFailure=envelope.result===false||envelope.success===false;
 const validCode=code===undefined||code===null||[0,200].includes(Number(code));
 const payload=envelope.data!==undefined?envelope.data:envelope;
 const authShape=stage==='/authentication/getAccessToken'&&typeof payload?.accessToken==='string'&&payload.accessToken.length>10;
 const readShape=body===undefined&&(Array.isArray(payload)||Array.isArray(payload?.list)||Array.isArray(payload?.variants));
 const shapeOK=authShape||readShape;
 report({stage,http:r.status,code:typeof code==='number'||/^\d{1,8}$/.test(String(code))?Number(code):'absent',success:explicitSuccess,failed:explicitFailure,shape:Array.isArray(payload)?'array':payload===null?'null':typeof payload,hasAccessToken:authShape,hasList:Array.isArray(payload?.list),message:explicitFailure?str(envelope.message).replace(/[A-Za-z0-9_-]{45,}/g,'[redacted]').slice(0,180):undefined});
 if(explicitFailure||!validCode||(!explicitSuccess&&!shapeOK))throw Error(stage+' rejected or unrecognized response');
 return payload;
}
const str=v=>String(v??'');
function publicPhoto(value){
 try{const u=new URL(value);if(u.protocol==='https:'&&(/(^|\.)cjdropshipping\.com$/.test(u.hostname)||/^(cc-west-usa|cc-west)\.[a-z0-9.-]+\.aliyuncs\.com$/.test(u.hostname)))return u.origin+u.pathname}catch{}
 return null;
}



const groups=[
 {name:'Home and accommodation',target:30,terms:['drawer organizer','wardrobe organizer','storage bag','laundry bag','underwear organizer','sink organizer','desk storage','shoe rack','foldable storage box','closet organizer','adhesive hook','broom holder','cable clips'],match:/organizer|organiser|storage|laundry|hook|holder|rack|divider|basket/i},
 {name:'Car accessories',target:20,terms:['car seat organizer','car trunk organizer','car storage bag','car cup holder','car cleaning brush','car headrest hook','car sun visor organizer','car trash bag','car tissue holder','car seat back storage'],match:/car|automotive|vehicle|seat|trunk|dashboard/i},
 {name:'Travel essentials',target:30,terms:['packing cubes','travel toiletry bag','travel storage pouch','luggage tag','travel shoe bag','travel document wallet','passport holder','travel laundry bag','travel compression bag','travel luggage organizer','foldable travel bag','travel neck pillow'],match:/travel|luggage|packing|passport|toiletry|suitcase|shoe bag|neck pillow/i},
 {name:'Laptop and tech accessories',target:30,terms:['Samsung Galaxy S26 Ultra case','Samsung Galaxy S25 Ultra case','Samsung Galaxy S24 Ultra case','iPhone 17 Pro Max case','iPhone 16 Pro Max case','iPhone 15 Pro Max case','Samsung Galaxy S26 Ultra screen protector','Samsung Galaxy S25 Ultra screen protector','Samsung Galaxy S24 Ultra screen protector','iPhone screen protector','iPhone camera lens protector','Samsung Galaxy Ultra camera protector','iPhone magnetic case','iPhone 14 case','iPhone 13 case','iPhone 12 case','Galaxy S24 case','Galaxy S25 case','Galaxy S26 case','foldable phone stand','tablet stand','laptop stand','laptop sleeve','cable organizer','desk cable clip','laptop pouch','mouse pad','keyboard cover','webcam privacy cover','phone holder','screen cleaning cloth'],match:/phone|galaxy|samsung|laptop|tablet|cable|keyboard|mouse|webcam|screen/i},
 {name:'Student and stationery',target:30,terms:['pencil case','pen organizer','book stand','document folder','binder pouch','desk pen holder','notebook cover','stationery storage','book sleeve','file organizer','desk mat','bookmark'],match:/pencil|pen |penholder|book|document|stationery|notebook|file|binder|desk mat|bookmark/i},
 {name:'Personal accessories',target:20,terms:['sunglasses case','glasses case','jewelry travel pouch','cosmetic storage bag','makeup brush organizer','hair accessories storage','small wallet','card holder','key organizer','bag organizer','compact mirror case','watch storage case'],match:/glasses|jewelry|jewellery|pouch|cosmetic bag|makeup bag|wallet|card holder|key holder|bag organizer|mirror case|watch case/i}
];
const safeRoute=new Set(['cjpacket asia ordinary','cjpacket ordinary','cjpacket air ordinary','cjpacket fast ordinary','yunexpress ordinary','cjpacket ordinary e']);
const reject=/battery|electric|charger|power bank|charging|wireless charging|knife|blade|weapon|pepper spray|liquid|medicine|supplement|cosmetics cream|serum|perfume|food|baby|infant|medical|counterfeit|replica|airbag|seat belt|brake|steering wheel|safety harness/i;
// Compatibility is variant-specific; use a positive exact model match, never infer from a search term.
const models=t=>[...new Set((str(t).toLowerCase().replace(/[-_]/g,' ').replace(/\+/g,' plus ').match(/\b(?:galaxy\s*)?s\s*(?:24|25|26)\s*(?:ultra|plus|\+|fe)?\b|\b(?:iphone|ip)\s*(?:1[2-9]|20)\s*(?:pro\s*max|pro|plus|mini|air|e)?\b/g)||[]).map(x=>x.replace(/^galaxy\s*/,'').replace(/^ip(?=\s*\d)/,'iphone').replace(/\s+/g,'')))];
const modelAccessory=t=>/case|cover|screen protector|tempered glass|lens protector|camera protector|film/i.test(t)&&/iphone|galaxy|samsung|\bs\s*2[456]\b/i.test(t);
const exactModel=(name,v)=>{const native=str(v.variantKey||v.variantNameEn);const vm=models(native),nm=models(name);if(vm.length===1)return vm[0];if(vm.length===0&&nm.length===1&&!/\b(?:universal|multiple models|all models)\b/i.test(name)&&!/\b(?:s\s*\d{2}|\d{2}\s*(?:pro|ultra|plus|max|mini))\b/i.test(native))return nm[0];return null;};
const modelLabel=m=>m.startsWith('iphone')?m.replace(/iphone(\d+)(.*)/,(_,n,s)=>'iPhone '+n+(s?' '+({promax:'Pro Max',pro:'Pro',plus:'Plus',mini:'mini',air:'Air',e:'e'}[s]||s):'')):m.replace(/s(\d+)(.*)/,(_,n,s)=>'Samsung Galaxy S'+n+(s?' '+({ultra:'Ultra',plus:'Plus',fe:'FE'}[s]||s):''));
const normalize=id=>str(id).split('/').pop();
const oldSkus=['CJNS110086905EV','CJNS117106801AZ','CJNS140418401AZ','CJBHNSNS10068-Black','CJYD228090802BY','CJQC206507501AZ','CJBJ215408601AZ','CJYD253914101AZ','CJYJ292094801AZ','CJJJJTCC01890-Pink-10x10','CJJJJTFZ00197-Green','CJYD272561602BY','CJYD316642201AZ','CJPG255451801AZ'];
async function liveCatalogue(){const t=process.env.NEXORA_STOREFRONT_PUBLIC_TOKEN;if(!t)throw Error('Storefront token missing');const products=[];let after=null;for(let i=0;i<12;i++){const r=await fetch('https://i8vb-nt4gax-a9.myshopify.com/api/2026-10/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Storefront-Access-Token':t},body:JSON.stringify({query:'query Count($after:String) @inContext(country:MY){products(first:50,after:$after){pageInfo{hasNextPage endCursor}nodes{title handle availableForSale variants(first:10){nodes{sku availableForSale}}}}}',variables:{after}}),signal:AbortSignal.timeout(15000)});const j=await r.json();if(!r.ok||j.errors||!j.data?.products)throw Error('Live catalogue verification failed');products.push(...j.data.products.nodes);if(!j.data.products.pageInfo.hasNextPage)return products;after=j.data.products.pageInfo.endCursor;}throw Error('Catalogue pagination incomplete')}
async function run(){
 if(process.env.VERCEL_ENV!=='production'||process.env.VERCEL_GIT_COMMIT_REF!=='mai'||!str(process.env.VERCEL_GIT_COMMIT_MESSAGE).startsWith(guard))return;
 const waveMatch=str(process.env.VERCEL_GIT_COMMIT_MESSAGE).match(/wave-(\d+)/);const wave=Number(waveMatch?.[1]||1);const deadline=Date.now()+24*60*1000;const before=await liveCatalogue();const active=before.filter(p=>p.availableForSale).length;const target=Math.min(40,Math.max(0,160-active));report({expansion:true,wave,active,target});if(!target)return;
 if(!process.env.CJ_API_KEY)throw Error('Configured CJ credential missing');const auth=await cj('/authentication/getAccessToken',{apiKey:process.env.CJ_API_KEY.trim()});token=auth?.accessToken;if(!token)throw Error('Auth missing');
 const shops=await cj('/shop/getShops');const matched=(Array.isArray(shops)?shops:[]).filter(s=>str(s.type).toLowerCase()==='shopify'&&Number(s.status)===1&&[s.name,s.aliasName].some(n=>['nexora','i8vb-nt4gax-a9','i8vb-nt4gax-a9.myshopify.com'].includes(str(n).trim().toLowerCase())));if(matched.length!==1)throw Error('Nexora store mismatch');const shopId=str(matched[0].id);
 const skus=new Set([...oldSkus,...before.flatMap(p=>p.variants.nodes.map(v=>str(v.sku)))]),pids=new Set();let complete=false;for(let page=1;page<=20;page++){const old=await cj('/product/conn/connection?'+new URLSearchParams({shopId,page:String(page),pageSize:'100'}));if(!Array.isArray(old?.list))throw Error('Connection list unavailable');for(const x of old.list){pids.add(str(x.cjProductId));if(x.platformVariantSku)skus.add(str(x.platformVariantSku))}if(old.list.length<100||page*100>=Number(old.total)){complete=true;break}}if(!complete)throw Error('Duplicate audit incomplete');
 let locationId='116955152679';const profile=await cj('/listed/queryShopAvailableProfiles',{shopId,shopLocationIds:[locationId],sources:'PUBLISH',forceRefresh:true});const selected=(profile.profiles||[]).find(p=>normalize(p.id)==='136027767079'&&(p.locations||[]).some(l=>normalize(l.id)===locationId&&l.fromCj===true));if(!selected)throw Error('CJ Malaysia profile unavailable');const profileId=selected.id;locationId=selected.locations.find(l=>normalize(l.id)==='116955152679'&&l.fromCj===true).id;
 const seen=new Set(),accepted=[],verified=new Set(),failed=new Set();let checked=0,apiFailures=0;const groupCount=new Map();
 const titles=new Set(before.map(p=>str(p.title).trim().toLowerCase()));
 const order=groups.map((_,i)=>groups[(i+wave-1)%groups.length]);const work=[];for(let t=0;t<Math.max(...groups.map(g=>g.terms.length));t++)for(const g of order)if(g.terms[t])work.push({g,term:g.terms[t]});
 async function verifyReceipt(rec){try{const s=await cj('/listed/queryPublishStatus',{listedId:rec.listedId});const state=s?.listedStatus;if(state==='PRODUCT_SUCCESS')verified.add(rec.sku);if(['PRODUCT_FAIL','PRODUCT_CANCEL'].includes(state))failed.add(rec.sku);report({expansion:true,sku:rec.sku,listedId:rec.listedId,status:state,reason:state==='PRODUCT_FAIL'?str(s.listedFailMessage).slice(0,150):undefined});}catch(e){report({expansion:true,sku:rec.sku,checkError:str(e.message).slice(0,100)})}}
 outer:for(let pass=0;pass<3;pass++){for(const {g,term} of work){if(accepted.length>=target||checked>=360||Date.now()>deadline||apiFailures>=6)break outer;
 if((groupCount.get(g.name)||0)>=Math.ceil(target/6)+2)continue;
 try{const result=await cj('/product/listV2?'+new URLSearchParams({page:String(pass+1),size:'35',keyWord:term,countryCode:'CN',startWarehouseInventory:'20',verifiedWarehouse:'1',endSellPrice:'8',orderBy:'4',sort:'desc'}));const rows=Array.isArray(result?.content)?result.content.flatMap(x=>x.productList||[]):Array.isArray(result?.list)?result.list:[];report({expansion:true,wave,group:g.name,term,page:pass+1,found:rows.length});let added=0;
 for(const item of rows){if(accepted.length>=target||checked>=360||Date.now()>deadline||added>=3||apiFailures>=6)break;const pid=str(item.id||item.pid),name=str(item.nameEn||item.productNameEn);if(!pid||pids.has(pid)||seen.has(pid)||!name||!g.match.test(name)||reject.test(name))continue;seen.add(pid);checked++;
 try{const p=await cj('/product/query?'+new URLSearchParams({pid,features:'enable_video'}));const name=str(p.productNameEn||item.nameEn).replace(/\s+/g,' ').trim();if(str(p.pid).toLowerCase()!==pid.toLowerCase()||reject.test(name)||!g.match.test(name))continue;const modelSpecific=modelAccessory(name);if(!modelSpecific&&titles.has(name.slice(0,120).toLowerCase()))continue;
 const variants=(p.variants||[]).filter(v=>v.vid&&v.variantSku&&!skus.has(str(v.variantSku))&&Number(v.variantSellPrice)>0&&Number(v.variantSellPrice)<=8&&Number(v.variantWeight)>0&&Number(v.variantWeight)<=800&&publicPhoto(v.variantImage)).slice(0,4);
 for(const v of variants){if(Date.now()>deadline)break;const model=modelSpecific?exactModel(name,v):null;if(modelSpecific&&!model)continue;const label=model?modelLabel(model):'';const title=model?('Compatible with '+label+' – '+(/screen protector|tempered glass|film/i.test(name)?'Screen Protector':/lens protector|camera protector/i.test(name)?'Camera Lens Protector':/magnetic/i.test(name)?'Magnetic Phone Case':'Phone Case')).slice(0,120):name.slice(0,120);if(titles.has(title.toLowerCase()))continue;const vid=str(v.vid),sku=str(v.variantSku);const stock=await cj('/product/stock/queryByVid?'+new URLSearchParams({vid}));const qty=(Array.isArray(stock)?stock:[]).filter(s=>s.countryCode==='CN'&&(!s.vid||str(s.vid)===vid)).reduce((n,s)=>n+Math.max(0,Number(s.cjInventoryNum??s.cjInventory??0)||0),0);if(qty<20)continue;
 const inv=await cj('/listed/publishWarehouseInventory',{shopId,cjProductId:pid,cjVariantIds:[vid]});const lv=(inv.variantWarehouseInventories||[]).find(x=>str(x.cjVariantId)===vid);if(inv.canPublish!==true||lv?.canPublish!==true||!lv.inventories?.some(w=>normalize(w.shopWarehouseId)===normalize(locationId)&&Number(w.publishInventory)>=20))continue;
 const rates=await cj('/logistic/freightCalculate',{startCountryCode:'CN',endCountryCode:'MY',products:[{vid,quantity:1}]});const rate=(Array.isArray(rates)?rates:[]).filter(x=>safeRoute.has(str(x.logisticName).trim().toLowerCase())&&Number(x.totalPostageFee??x.logisticPrice)>0).sort((a,b)=>Number(a.totalPostageFee??a.logisticPrice)-Number(b.totalPostageFee??b.logisticPrice))[0];if(!rate)continue;
 const cost=Number(v.variantSellPrice),freight=Number(rate.totalPostageFee??rate.logisticPrice);if(!Number.isFinite(cost+freight)||cost+freight>12)continue;const photos=[...new Set([publicPhoto(v.variantImage),...(Array.isArray(p.productImageSet)?p.productImageSet:[]).map(publicPhoto)].filter(Boolean))].slice(0,6);if(!photos.length)continue;
 const price=Math.ceil(((cost+freight)*4.8+2)/.69/5)*5-.1;const variant=str(v.variantKey||v.variantNameEn).slice(0,100);const safe=t=>str(t).replace(/[<>&]/g,'');const payload={shopId,productId:pid,productTitle:title,productDescription:'<p>'+safe(title)+'</p><p>Selected for practical everyday use. Variant: '+safe(variant)+'. See genuine supplier photographs for exact details.</p>',bigImg:photos[0],images:photos.map(url=>({url})),defaultAreaId:'1',sourceCountry:'China',sourceCountryCode:'CN',targetCountry:'Malaysia',targetCountryCode:'MY',logisticsWay:rate.logisticName,publishPriceCurrency:'MYR',platformBrandId:'Nexora',tags:'NEXORA,supplier-cj,'+g.name+(model?',phone accessories,'+label:''),locationIds:[locationId],deliveryProfileId:profileId,deliveryProfileName:selected.name,categoryId:model?'Mobile phone accessories':'Everyday and travel accessories',enableLogisticsFee:true,variants:[{variantId:vid,sku,price,image:photos[0],shippingCost:freight,weight:Math.round(Number(v.variantWeight))}]};
 const receipt=await cj('/listed/publishAsync',payload);const listedId=typeof receipt==='string'?receipt:str(receipt?.listedId||receipt?.id);if(!listedId)throw Error('Ambiguous listing receipt; do not retry blindly');const rec={sku,listedId,title,group:g.name};accepted.push(rec);pids.add(pid);skus.add(sku);titles.add(title.toLowerCase());added++;groupCount.set(g.name,(groupCount.get(g.name)||0)+1);report({expansion:true,wave,status:'SUBMITTED',...rec,qty,price,costUSD:cost,freightUSD:freight,route:rate.logisticName,variant});if(accepted.length%5===0){for(const x of accepted.filter(x=>!verified.has(x.sku)&&!failed.has(x.sku)))await verifyReceipt(x);if(failed.size>=5&&verified.size===0)break outer;}break;
 }}catch(e){apiFailures++;report({expansion:true,wave,group:g.name,reason:str(e.message).slice(0,150)});if(str(e.message).includes('publishAsync')&&verified.size===0)break outer}
 }}catch(e){apiFailures++;report({expansion:true,wave,term,reason:str(e.message).slice(0,150)})}
 }}
 for(const rec of accepted.filter(x=>!verified.has(x.sku)&&!failed.has(x.sku)))await verifyReceipt(rec);
 const after=await liveCatalogue();report({expansion:true,wave,status:'FINISHED',checked,submitted:accepted.length,confirmed:verified.size,failed:failed.size,unresolved:accepted.length-verified.size-failed.size,liveAvailable:after.filter(p=>p.availableForSale).length,groups:Object.fromEntries(groupCount)});
}
run().catch(e=>report({expansion:true,blocked:str(e.message).slice(0,180)}));

// Wave 2: prioritize model-compatible accessories after wave 1 reconciliation.
