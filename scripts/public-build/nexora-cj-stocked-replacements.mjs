// Authorized NEXORA warehouse-stock replacement sourcing. No order/payment actions.
const guard='NEXORA_CJ_STOCKED_REPLACEMENTS_20261206';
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
const keywords=['phone stand','travel pouch','pencil case','luggage tag','phone case','packing cube','desk organizer'];
const safeRoute=new Set(['cjpacket asia ordinary','cjpacket ordinary','cjpacket air ordinary','cjpacket fast ordinary','yunexpress ordinary','cjpacket ordinary e']);
async function run(){
 if(process.env.VERCEL_ENV!=='production'||process.env.VERCEL_GIT_COMMIT_REF!=='mai'||!str(process.env.VERCEL_GIT_COMMIT_MESSAGE).startsWith(guard))return;
 if(!process.env.CJ_API_KEY)throw Error('Configured CJ credential missing');
 const auth=await cj('/authentication/getAccessToken',{apiKey:process.env.CJ_API_KEY.trim()});token=auth?.accessToken;if(!token)throw Error('Auth missing');
 const shops=await cj('/shop/getShops');const matches=(Array.isArray(shops)?shops:[]).filter(s=>str(s.type).toLowerCase()==='shopify'&&Number(s.status)===1&&[s.name,s.aliasName].some(n=>['nexora','i8vb-nt4gax-a9','i8vb-nt4gax-a9.myshopify.com'].includes(str(n).trim().toLowerCase())));
 if(matches.length!==1)throw Error('Nexora not uniquely verified');const shopId=str(matches[0].id);
 const old=await cj('/product/conn/connection?'+new URLSearchParams({shopId,page:'1',pageSize:'100'}));if(!Array.isArray(old?.list)||Number(old.total)>100)throw Error('Duplicate audit incomplete');
 const existingPids=new Set(old.list.map(x=>str(x.cjProductId)));for(const x of old.list)if(x.platformVariantSku)existingSkus.add(str(x.platformVariantSku));
 const locationId='gid://shopify/Location/116955152679';
 const profile=await cj('/listed/queryShopAvailableProfiles',{shopId,shopLocationIds:[locationId],sources:'PUBLISH',forceRefresh:true});const eligible=(profile.profiles||[]).filter(p=>(p.locations||[]).some(l=>str(l.id)===locationId&&l.fromCj===true));report({replacement:true,profiles:(profile.profiles||[]).map(p=>({id:p.id,name:p.name,locations:(p.locations||[]).map(l=>({id:l.id,fromCj:l.fromCj}))}))});const selected=eligible.find(p=>str(p.id).endsWith('/136027767079'))||eligible[0];if(!selected?.id)throw Error('No eligible CJ shipping profile returned after refresh');const profileId=selected.id;
 
 const used=new Set();let submitted=0,checked=0;
 for(const keyword of keywords){if(submitted>=3||checked>=12)break;
  try{
   const result=await cj('/product/listV2?'+new URLSearchParams({page:'1',size:'8',keyWord:keyword,countryCode:'CN',startWarehouseInventory:'20',verifiedWarehouse:'1',endSellPrice:'8',orderBy:'4',sort:'desc'}));
   const rows=Array.isArray(result?.content)?result.content.flatMap(x=>x.productList||[]):Array.isArray(result?.list)?result.list:[];
   report({replacement:true,keyword,found:rows.length});
   for(const item of rows.slice(0,3)){if(submitted>=3||checked>=12)break;const pid=str(item.id||item.pid);const name=str(item.nameEn||item.productNameEn);if(!pid||existingPids.has(pid)||used.has(pid)||!name||/battery|electric|weapon|knife|liquid|brand replica|counterfeit/i.test(name))continue;used.add(pid);checked++;
    try{
     const p=await cj('/product/query?'+new URLSearchParams({pid,features:'enable_video'}));if(str(p.pid).toLowerCase()!==pid.toLowerCase())continue;
     const variants=(p.variants||[]).filter(v=>v.vid&&v.variantSku&&!existingSkus.has(str(v.variantSku))&&Number(v.variantSellPrice)>0&&Number(v.variantSellPrice)<=8&&Number(v.variantWeight)>0&&Number(v.variantWeight)<=600&&publicPhoto(v.variantImage)).slice(0,3);
     for(const v of variants){const stock=await cj('/product/stock/queryByVid?'+new URLSearchParams({vid:str(v.vid)}));const list=Array.isArray(stock)?stock:Array.isArray(stock?.inventories)?stock.inventories:[];const qty=list.filter(s=>s.countryCode==='CN'&&(!s.vid||str(s.vid)===str(v.vid))).reduce((n,s)=>n+Math.max(0,Number(s.cjInventoryNum??s.cjInventory??0)||0),0);if(qty<20)continue;
      const rates=await cj('/logistic/freightCalculate',{startCountryCode:'CN',endCountryCode:'MY',products:[{vid:str(v.vid),quantity:1}]});
      const rate=(Array.isArray(rates)?rates:[]).filter(x=>safeRoute.has(str(x.logisticName).trim().toLowerCase())&&x.logisticPrice!=null&&Number.isFinite(Number(x.totalPostageFee??x.logisticPrice))&&Number(x.totalPostageFee??x.logisticPrice)>0).sort((a,b)=>Number(a.totalPostageFee??a.logisticPrice)-Number(b.totalPostageFee??b.logisticPrice))[0];if(!rate)continue;
      const cost=Number(v.variantSellPrice),freight=Number(rate.totalPostageFee??rate.logisticPrice);if(cost+freight>12)continue;
      const gallery=Array.isArray(p.productImageSet)?p.productImageSet:[];const photos=[...new Set([publicPhoto(v.variantImage),...gallery.map(publicPhoto)].filter(Boolean))].slice(0,6);if(!photos.length)continue;
      const price=Math.ceil(((cost+freight)*4.8+2)/.69/5)*5-.1;const variant=str(v.variantKey||v.variantNameEn).slice(0,100)||str(v.variantSku);
      const title=str(p.productNameEn||name).slice(0,130);if(!/stand|organizer|organiser|pouch|bag|case|tag|packing|stationery|holder/i.test(title))continue;if(/phone case/i.test(title)&&!/iphone|samsung|pixel|huawei|xiaomi|oppo|vivo|honor/i.test(variant))continue;
      report({replacement:true,status:'qualified',title,sku:v.variantSku,cjWarehouseQty:qty,costUSD:cost,shippingUSD:freight,route:rate.logisticName,days:rate.logisticAging,priceMYR:price,image:photos[0]});
      const payload={shopId,productId:pid,productTitle:title,bigImg:photos[0],images:photos.map(url=>({url})),defaultAreaId:'1',sourceCountry:'China',sourceCountryCode:'CN',targetCountry:'Malaysia',targetCountryCode:'MY',logisticsWay:rate.logisticName,publishPriceCurrency:'MYR',platformBrandId:'Nexora',tags:'NEXORA,student essentials Malaysia,supplier-cj',locationIds:[locationId],deliveryProfileId:profileId,deliveryProfileName:selected.name,categoryId:/phone case/i.test(title)?'Phone cases':/stand/i.test(title)?'Device stands':'Travel and study accessories',enableLogisticsFee:true,productOptionNameList:['Style'],variants:[{variantId:str(v.vid),sku:str(v.variantSku),price,image:photos[0],shippingCost:freight,weight:Math.round(Number(v.variantWeight)),options:[{optionName:'Style',optionValue:variant}]}]};
      const receipt=await cj('/listed/publishAsync',payload);const listedId=typeof receipt==='string'||typeof receipt==='number'?str(receipt):str(receipt?.listedId||receipt?.id);if(!listedId)throw Error('Ambiguous listing receipt; no retry');submitted++;existingSkus.add(str(v.variantSku));existingPids.add(pid);report({replacement:true,status:'submitted',sku:v.variantSku,listedId});
      for(let i=0;i<3;i++){await sleep(5500);const state=await cj('/listed/queryPublishStatus',{listedId});report({replacement:true,sku:v.variantSku,status:state?.listedStatus,reason:state?.listedStatus==='PRODUCT_FAIL'?str(state.listedFailMessage).slice(0,180):undefined});if(['PRODUCT_SUCCESS','PRODUCT_FAIL','PRODUCT_CANCEL'].includes(state?.listedStatus))break}break;
     }
    }catch(e){report({replacement:true,keyword,status:'blocked',reason:str(e.message).slice(0,150)});if(str(e.message).includes('publishAsync')){report({replacement:true,status:'listing stopped after rejection to avoid repeated paid calls'});return}}
   }
  }catch(e){report({replacement:true,keyword,reason:str(e.message).slice(0,150)})}
 }
 report({replacement:true,status:'finished',checked,submitted});
}
run().catch(e=>report({replacement:true,status:'blocked',reason:str(e.message).slice(0,150)}));
