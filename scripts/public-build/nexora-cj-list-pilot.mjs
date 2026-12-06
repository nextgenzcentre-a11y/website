// NEXORA one-time supplier-native listing pilot. No purchase, order, or payment actions.
const guard='NEXORA_CJ_LIST_PILOT_20261206';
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
 report({stage,http:r.status,code:typeof code==='number'||/^\d{1,8}$/.test(String(code))?Number(code):'absent',success:explicitSuccess,failed:explicitFailure,shape:Array.isArray(payload)?'array':payload===null?'null':typeof payload,hasAccessToken:authShape,hasList:Array.isArray(payload?.list)});
 if(explicitFailure||!validCode||(!explicitSuccess&&!shapeOK))throw Error(stage+' rejected or unrecognized response');
 return payload;
}
const str=v=>String(v??'');
function publicPhoto(value){
 try{const u=new URL(value);if(u.protocol==='https:'&&(/(^|\.)cjdropshipping\.com$/.test(u.hostname)||/^(cc-west-usa|cc-west)\.[a-z0-9.-]+\.aliyuncs\.com$/.test(u.hostname)))return u.origin+u.pathname}catch{}
 return null;
}

const candidates=[
 {pid:'4C56FFFA-399B-4E05-98C6-092BB3A724A9',title:'Foldable Laptop Stand for Study and Work',type:'Laptop stands',match:/laptop|notebook/i,description:'An adjustable or foldable laptop support for a compact study workspace. Check the selected variant and supplier photographs for its configuration.'},
 {pid:'1824293787209191424',title:'Foldable Standing Pencil Case',type:'Stationery',match:/pencil|pen case|pouch/i,description:'Keep pens and everyday stationery organised on a student desk or in your bag. See the selected variant and photographs for the exact design.'},
 {pid:'1736214353885532160',title:'Desktop Stationery Organizer and Pen Holder',type:'Desk organizers',match:/pen holder|stationery|desktop/i,description:'A practical desktop organiser for study and work. Check the selected variant and supplier images for its design and dimensions.'}
];
async function run(){
 if(process.env.VERCEL_ENV!=='production'||process.env.VERCEL_GIT_COMMIT_REF!=='mai'||!str(process.env.VERCEL_GIT_COMMIT_MESSAGE).startsWith(guard)){return}
 if(!process.env.CJ_API_KEY)throw Error('Missing configured credential');
 const auth=await cj('/authentication/getAccessToken',{apiKey:process.env.CJ_API_KEY.trim()});token=auth?.accessToken;if(!token)throw Error('CJ access token missing');
 const stores=await cj('/shop/getShops');const matches=(Array.isArray(stores)?stores:[]).filter(s=>str(s.type).toLowerCase()==='shopify'&&Number(s.status)===1&&[s.name,s.aliasName].some(n=>['nexora','i8vb-nt4gax-a9','i8vb-nt4gax-a9.myshopify.com'].includes(str(n).trim().toLowerCase())));if(matches.length!==1)throw Error('Nexora shop not uniquely matched');const shopId=str(matches[0].id);
 const old=await cj('/product/conn/connection?'+new URLSearchParams({shopId,page:'1',pageSize:'100'}));if(!Array.isArray(old?.list)||Number(old.total)>100)throw Error('Cannot verify duplicates');
 const setting=await cj('/shop/inventorySyncSetting?'+new URLSearchParams({shopId}));
 report({pilot:true,stage:'inventory setting',level:setting?.settingLevel,locations:(setting?.locations||[]).map(x=>({name:x.storeLocationName,id:x.storeLocationId,strategy:x.syncStrategy,types:x.inventoryTypes})),strategies:setting?.availableSyncStrategies});
 const locations=(setting?.locations||[]).filter(l=>str(l.storeLocationName).toLowerCase()==='cjdropshipping'&&str(l.storeLocationId).replace(/^gid:\/\/shopify\/Location\//,'')==='116955152679');if(locations.length!==1)throw Error('CJ fulfilment location not verified');
 const locationId='gid://shopify/Location/116955152679';
 const profile=await cj('/listed/queryShopAvailableProfiles',{shopId,shopLocationIds:[locationId],sources:'PUBLISH'});
 const flattened=JSON.stringify(profile);report({pilot:true,stage:'profile check',needBinding:profile?.isNeedBindProfile,availableExistingProfile:flattened.includes('136027767079')});
 if(profile?.isNeedBindProfile===true&&!flattened.includes('136027767079'))throw Error('No verified CJ Malaysia shipping profile for listing');
 // Preserve current store settings. Read inventory sync for the existing six separately.
 const existing=old.list.filter(x=>x.platformProductId&&x.platformVariantId);
 for(let i=0;i<existing.length;i+=5){try{const result=await cj('/shop/product/inventorySyncDetail',{shopId,items:existing.slice(i,i+5).map(x=>({platformProductId:str(x.platformProductId),platformVariantIds:[str(x.platformVariantId)]}))});const list=Array.isArray(result)?result:Array.isArray(result?.list)?result.list:[];report({pilot:true,stage:'inventory sync readback',items:list.map(x=>({sku:x.platformVariantSku,connected:x.relevanceStatus,canSync:x.canSyncInventory,lastStatus:x.lastSyncStatus,warehouses:(x.warehouses||[]).map(w=>({status:w.lastSyncStatus,name:w.storeWarehouseName||w.storeLocationName}))}))})}catch(e){report({pilot:true,stage:'inventory sync readback',reason:str(e.message).slice(0,120)})}}
 for(const item of candidates){
  try{
   if(old.list.some(x=>str(x.cjProductId)===item.pid)){report({pilot:true,title:item.title,status:'already connected; skipped'});continue}
   const p=await cj('/product/query?'+new URLSearchParams({pid:item.pid,features:'enable_video'}));if(str(p?.pid).toUpperCase()!==item.pid.toUpperCase()||!item.match.test(str(p.productNameEn)))throw Error('Product identity mismatch');
   const variants=(p.variants||[]).filter(v=>str(v.pid).toUpperCase()===item.pid.toUpperCase()&&v.vid&&v.variantSku&&Number(v.variantSellPrice)>0&&Number(v.variantWeight)>0&&Number(v.variantWeight)<1200&&publicPhoto(v.variantImage)).sort((a,b)=>Number(a.variantSellPrice)-Number(b.variantSellPrice)).slice(0,4);
   let chosen;
   for(const v of variants){const stock=await cj('/product/stock/queryByVid?'+new URLSearchParams({vid:str(v.vid)}));if(!Array.isArray(stock)||!stock.some(x=>x.countryCode==='CN'&&str(x.vid)===str(v.vid)&&Number(x.totalInventoryNum)>10))continue;const rates=await cj('/logistic/freightCalculate',{startCountryCode:'CN',endCountryCode:'MY',products:[{vid:str(v.vid),quantity:1}]});const allowed=new Set(['cjpacket asia ordinary','cjpacket ordinary','cjpacket air ordinary','cjpacket fast ordinary','yunexpress ordinary','cjpacket ordinary e']);const rate=(Array.isArray(rates)?rates:[]).filter(x=>allowed.has(str(x.logisticName).toLowerCase())&&x.logisticPrice!=null&&Number.isFinite(Number(x.totalPostageFee??x.logisticPrice))&&Number(x.totalPostageFee??x.logisticPrice)>=0).sort((a,b)=>Number(a.totalPostageFee??a.logisticPrice)-Number(b.totalPostageFee??b.logisticPrice))[0];if(!rate)continue;const shipping=Number(rate.totalPostageFee??rate.logisticPrice),cost=Number(v.variantSellPrice);if(cost+shipping>15)continue;chosen={v,rate,shipping,cost};break}
   if(!chosen)throw Error('No suitable verified Malaysia variant under landed cost cap');
   const {v,rate,cost,shipping}=chosen;const photos=[...new Set([publicPhoto(v.variantImage),...(p.productImageSet||[]).map(publicPhoto)].filter(Boolean))].slice(0,8);if(photos.length<2)throw Error('Insufficient verified supplier photographs');
   // conservative 4.8 MYR/USD costing buffer; price targets 30% margin after estimated 6% fees.
   const price=Math.ceil(((cost+shipping)*4.8+2)/.64/5)*5-0.1;
   const variantTitle=str(v.variantKey||v.variantNameEn).slice(0,100);const title=item.title+(variantTitle&&variantTitle.length<45?' – '+variantTitle:'');
   const payload={shopId,productId:item.pid,productTitle:title,productDescription:'<p>'+item.description+'</p>',bigImg:photos[0],images:photos.map(url=>({url})),defaultAreaId:'1',sourceCountry:'China',sourceCountryCode:'CN',targetCountry:'Malaysia',targetCountryCode:'MY',logisticsWay:rate.logisticName,publishPriceCurrency:'MYR',tags:'NEXORA,student essentials Malaysia,supplier-cj',categoryId:item.type,platformBrandId:'Nexora',locationIds:[locationId],enableLogisticsFee:true,variants:[{variantId:str(v.vid),sku:v.variantSku,price,shippingCost:shipping,image:photos[0],variantTitle,weight:Number(v.variantWeight)}]};
   if(flattened.includes('136027767079'))payload.deliveryProfileId='gid://shopify/DeliveryProfile/136027767079';
   const listing=await cj('/listed/publishAsync',payload);const listedId=typeof listing==='string'||typeof listing==='number'?str(listing):str(listing?.listedId||listing?.id);if(!listedId)throw Error('Listing receipt missing; do not retry blindly');
   report({pilot:true,title,sku:v.variantSku,listedId,priceMYR:price,productUSD:cost,shippingUSD:shipping,route:rate.logisticName,status:'submitted'});
   for(let i=0;i<4;i++){await sleep(6000);const state=await cj('/listed/queryPublishStatus',{listedId});const status=state?.listedStatus;report({pilot:true,title,sku:v.variantSku,status,productUrl:status==='PRODUCT_SUCCESS'?state.platformProductUrl:undefined,reason:status==='PRODUCT_FAIL'?str(state.listedFailMessage).slice(0,180):undefined});if(['PRODUCT_SUCCESS','PRODUCT_FAIL','PRODUCT_CANCEL'].includes(status))break}
  }catch(e){report({pilot:true,title:item.title,status:'blocked',reason:str(e.message).slice(0,180)})}
 }
}
run().catch(e=>report({pilot:true,status:'blocked',reason:str(e.message).slice(0,180)}));
