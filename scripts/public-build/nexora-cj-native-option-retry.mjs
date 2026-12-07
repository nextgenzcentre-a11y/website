// Authorized NEXORA warehouse-stock replacement sourcing. No order/payment actions.
const guard='NEXORA_CJ_NATIVE_OPTION_RETRY_20261207';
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


const existingSkus=new Set(['CJNS110086905EV','CJNS117106801AZ','CJNS140418401AZ','CJBHNSNS10068-Black','CJYD228090802BY','CJQC206507501AZ','CJBJ215408601AZ']);
const keywords=['phone stand','travel pouch','pencil case','luggage tag','packing cube','desk organizer','laptop sleeve','document folder','cable organizer','laundry bag','storage bag','book stand','travel wallet','toiletry bag','backpack','lunch bag','passport holder','phone holder','drawer organizer','shoe bag','tablet stand','stationery','foldable bag','sleep mask'];
const safeRoute=new Set(['cjpacket asia ordinary','cjpacket ordinary','cjpacket air ordinary','cjpacket fast ordinary','yunexpress ordinary','cjpacket ordinary e']);
async function run(){
 if(process.env.VERCEL_ENV!=='production'||process.env.VERCEL_GIT_COMMIT_REF!=='mai'||!str(process.env.VERCEL_GIT_COMMIT_MESSAGE).startsWith(guard))return;
 if(!process.env.CJ_API_KEY)throw Error('Configured CJ credential missing');
 const auth=await cj('/authentication/getAccessToken',{apiKey:process.env.CJ_API_KEY.trim()});token=auth?.accessToken;if(!token)throw Error('Auth missing');
 const shops=await cj('/shop/getShops');const matches=(Array.isArray(shops)?shops:[]).filter(s=>str(s.type).toLowerCase()==='shopify'&&Number(s.status)===1&&[s.name,s.aliasName].some(n=>['nexora','i8vb-nt4gax-a9','i8vb-nt4gax-a9.myshopify.com'].includes(str(n).trim().toLowerCase())));
 if(matches.length!==1)throw Error('Nexora not uniquely verified');const shopId=str(matches[0].id);
 const old=await cj('/product/conn/connection?'+new URLSearchParams({shopId,page:'1',pageSize:'100'}));if(!Array.isArray(old?.list)||Number(old.total)>100)throw Error('Duplicate audit incomplete');
 const existingPids=new Set(old.list.map(x=>str(x.cjProductId)));for(const x of old.list)if(x.platformVariantSku)existingSkus.add(str(x.platformVariantSku));
 const normalize=id=>str(id).split('/').pop();let locationId='116955152679';
 const profile=await cj('/listed/queryShopAvailableProfiles',{shopId,shopLocationIds:[locationId],sources:'PUBLISH',forceRefresh:true});const eligible=(profile.profiles||[]).filter(p=>(p.locations||[]).some(l=>normalize(l.id)===normalize(locationId)&&l.fromCj===true));report({replacement:true,profiles:(profile.profiles||[]).map(p=>({id:p.id,name:p.name,locations:(p.locations||[]).map(l=>({id:l.id,fromCj:l.fromCj}))}))});const selected=eligible.find(p=>normalize(p.id)==='136027767079')||eligible[0];if(!selected?.id)throw Error('No eligible CJ shipping profile returned after refresh');const profileId=selected.id;locationId=selected.locations.find(l=>normalize(l.id)==='116955152679'&&l.fromCj===true).id;report({replacement:true,verifiedProfile:profileId,verifiedLocation:locationId});
 
 const candidates=[['CJYD253914101AZ','Portable Zipper Glasses Case'],['CJYJ292094801AZ','Zipped Sunglasses Case'],['CJJJJTCC01890-Pink-10x10','Velvet Jewelry Travel Pouch'],['CJJJJTFZ00197-Green','Nylon Travel Packing Organizer'],['CJYD272561602BY','Embroidery Thread Storage Organizer'],['CJYD316642201AZ','Car Door Storage Organizer'],['CJPG255451801AZ','Leather Phone Case']];const accepted=[];
 for(const [sku,title] of candidates){if(existingSkus.has(sku))continue;try{
 const p=await cj('/product/query?'+new URLSearchParams({variantSku:sku,features:'enable_video'}));const v=(p.variants||[]).find(x=>str(x.variantSku)===sku);const pid=str(p.pid);if(!v?.vid||!pid||existingPids.has(pid)||!publicPhoto(v.variantImage))continue;
 const stock=await cj('/product/stock/queryByVid?'+new URLSearchParams({vid:str(v.vid)}));const qty=(Array.isArray(stock)?stock:[]).filter(s=>s.countryCode==='CN').reduce((n,s)=>n+Math.max(0,Number(s.cjInventoryNum??s.cjInventory??0)||0),0);if(qty<20)continue;
 const listable=await cj('/listed/publishWarehouseInventory',{shopId,cjProductId:pid,cjVariantIds:[str(v.vid)]});const lv=(listable.variantWarehouseInventories||[]).find(x=>str(x.cjVariantId)===str(v.vid));if(listable.canPublish!==true||lv?.canPublish!==true||!lv.inventories?.some(w=>normalize(w.shopWarehouseId)===normalize(locationId)&&Number(w.publishInventory)>=20))continue;
 const rates=await cj('/logistic/freightCalculate',{startCountryCode:'CN',endCountryCode:'MY',products:[{vid:str(v.vid),quantity:1}]});const rate=(Array.isArray(rates)?rates:[]).filter(x=>safeRoute.has(str(x.logisticName).trim().toLowerCase())&&Number(x.totalPostageFee??x.logisticPrice)>0).sort((a,b)=>Number(a.totalPostageFee??a.logisticPrice)-Number(b.totalPostageFee??b.logisticPrice))[0];if(!rate)continue;
 const cost=Number(v.variantSellPrice),freight=Number(rate.totalPostageFee??rate.logisticPrice);if(!Number.isFinite(cost)||cost<=0||cost+freight>12)continue;
 const photos=[...new Set([publicPhoto(v.variantImage),...(Array.isArray(p.productImageSet)?p.productImageSet:[]).map(publicPhoto)].filter(Boolean))].slice(0,6);
 const price=Math.ceil(((cost+freight)*4.8+2)/.69/5)*5-.1;
 // CJ docs: if both option names and variant options are omitted, CJ supplies its native option set. Never substitute Style.
 const payload={shopId,productId:pid,productTitle:title,productDescription:'<p>'+title+' for everyday use. Check the selected variant and photographs for exact specifications.</p>',bigImg:photos[0],images:photos.map(url=>({url})),defaultAreaId:'1',sourceCountry:'China',sourceCountryCode:'CN',targetCountry:'Malaysia',targetCountryCode:'MY',logisticsWay:rate.logisticName,publishPriceCurrency:'MYR',platformBrandId:'Nexora',tags:'NEXORA,supplier-cj',locationIds:[locationId],deliveryProfileId:profileId,deliveryProfileName:selected.name,categoryId:'Everyday and travel accessories',enableLogisticsFee:true,variants:[{variantId:str(v.vid),sku,price,image:photos[0],shippingCost:freight,weight:Math.round(Number(v.variantWeight))}]};
 report({retry:true,sku,title,qty,price,variant:str(v.variantKey),route:rate.logisticName,shippingUSD:freight});
 const receipt=await cj('/listed/publishAsync',payload);const listedId=typeof receipt==='string'?receipt:str(receipt?.listedId||receipt?.id);if(!listedId)throw Error('No listing receipt');accepted.push({sku,listedId});existingPids.add(pid);existingSkus.add(sku);report({retry:true,sku,listedId,status:'SUBMITTED'});
 }catch(e){report({retry:true,sku,error:str(e.message).slice(0,150)})}}
 let done=0;for(const rec of accepted){for(let i=0;i<4;i++){await sleep(3500);try{const state=await cj('/listed/queryPublishStatus',{listedId:rec.listedId});report({retry:true,sku:rec.sku,listedId:rec.listedId,status:state?.listedStatus,reason:state?.listedStatus==='PRODUCT_FAIL'?str(state.listedFailMessage).slice(0,180):undefined,productUrl:state?.platformProductUrl});if(['PRODUCT_SUCCESS','PRODUCT_FAIL','PRODUCT_CANCEL'].includes(state?.listedStatus)){if(state.listedStatus==='PRODUCT_SUCCESS')done++;break}}catch(e){report({retry:true,sku:rec.sku,error:str(e.message).slice(0,120)});break}}}
 report({retry:true,submitted:accepted.length,successful:done});
}
run().catch(e=>report({retry:true,blocked:str(e.message).slice(0,180)}));
