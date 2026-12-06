// One-time authorized NEXORA product refresh; no orders, inventory purchases, or quantity writes.
const guard='NEXORA_CJ_PULL_AUDIT_20261206';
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


const targets=[
['10618682442023','52903238533415','CJNS110086905EV'],
['10618682638631','52903238959399','CJNS117106801AZ'],
['10622425137447','52924858990887','CJBHNSNS10068-Black'],
['10622425170215','52924859023655','CJYD228090802BY'],
['10622425202983','52924861088039','CJQC206507501AZ']
];
async function run(){
 if(process.env.VERCEL_ENV!=='production'||process.env.VERCEL_GIT_COMMIT_REF!=='mai'||!str(process.env.VERCEL_GIT_COMMIT_MESSAGE).startsWith(guard))return;
 const auth=await cj('/authentication/getAccessToken',{apiKey:process.env.CJ_API_KEY.trim()});token=auth?.accessToken;if(!token)throw Error('Auth missing');
 const shops=await cj('/shop/getShops');const matching=(Array.isArray(shops)?shops:[]).filter(s=>str(s.type).toLowerCase()==='shopify'&&Number(s.status)===1&&[s.name,s.aliasName].some(n=>['nexora','i8vb-nt4gax-a9','i8vb-nt4gax-a9.myshopify.com'].includes(str(n).trim().toLowerCase())));
 if(matching.length!==1)throw Error('Nexora store not uniquely matched');const shopId=str(matching[0].id);
 report({refresh:true,syncInventory:matching[0].syncInventory});
 const connection=await cj('/product/conn/connection?'+new URLSearchParams({shopId,page:'1',pageSize:'100'}));if(!Array.isArray(connection?.list)||Number(connection.total)>100)throw Error('Connection list unavailable');
 for(const [pid,vid,sku] of targets){const m=connection.list.filter(x=>str(x.platformProductId)===pid&&str(x.platformVariantId)===vid);if(m.length!==1||!m[0].cjVariantId||m[0].targetCountryCode!=='MY')throw Error('Unexpected connection: '+sku)}
 const settings=await cj('/shop/inventorySyncSetting?'+new URLSearchParams({shopId}));report({refresh:true,settingLevel:settings.settingLevel,locations:(settings.locations||[]).map(l=>({name:l.storeLocationName,strategy:l.syncStrategy,types:l.inventoryTypes}))});
 let progress=await cj('/shop/product/pullProgress?'+new URLSearchParams({shopId}));
 if(progress.status!=='RUNNING'){const pull=await cj('/shop/product/pull',{shopId});report({refresh:true,pullAccepted:pull?.accepted===true});}
 for(let i=0;i<6;i++){await sleep(4000);progress=await cj('/shop/product/pullProgress?'+new URLSearchParams({shopId}));report({refresh:true,pullStatus:progress.status,total:progress.total,success:progress.success,fail:progress.fail});if(progress.status!=='RUNNING')break}
 const qs=new URLSearchParams({shopId});for(const [pid] of targets)qs.append('platformProductIds',pid);
 const detail=await cj('/shop/product/queryDetail?'+qs);
 for(const p of Array.isArray(detail)?detail:[]){for(const v of p.variants||[]){if(targets.some(t=>t[1]===str(v.platformVariantId)))report({refresh:true,sku:v.platformVariantSku,fulfillmentMode:v.inventoryItemStatus,relevance:v.relevanceStatus})}}
 const items=targets.map(([platformProductId,vid])=>({platformProductId,platformVariantIds:[vid]}));
 const sync=await cj('/shop/product/inventorySyncDetail',{shopId,items});
 for(const v of Array.isArray(sync)?sync:[]){report({refresh:true,sku:v.platformVariantSku,vid:v.platformVariantId,canSync:v.canSyncInventory,publishInventory:v.publishInventory,shopQuantity:v.shopQuantity,warehouses:(v.warehouses||[]).map(w=>({name:w.storeWarehouseName||w.storeLocationName,quantity:w.publishInventory,shopQuantity:w.shopQuantity,lastSyncQuantity:w.lastSyncQuantity,status:w.lastSyncStatus,reason:str(w.lastSyncFailMessage).slice(0,180)}))})}
 for(const [pid,vid,sku] of targets){try{const m=connection.list.find(x=>str(x.platformProductId)===pid&&str(x.platformVariantId)===vid);
 const rates=await cj('/logistic/freightCalculate',{startCountryCode:'CN',endCountryCode:'MY',products:[{vid:str(m.cjVariantId),quantity:1}]});
 const p=await cj('/product/query?'+new URLSearchParams({pid:str(m.cjProductId)}));const v=(p.variants||[]).find(x=>str(x.vid)===str(m.cjVariantId)&&str(x.variantSku)===sku);
 const selected=(Array.isArray(rates)?rates:[]).find(x=>str(x.logisticName)===str(m.logistics));
 report({refresh:true,sku,route:m.logistics,costUSD:v?.variantSellPrice,shippingUSD:selected?.totalPostageFee??selected?.logisticPrice,days:selected?.logisticAging,routeVerified:!!selected});
 }catch(e){report({refresh:true,sku,reason:str(e.message).slice(0,150)})}}
}
run().catch(e=>report({refresh:true,blocked:str(e.message).slice(0,150)}));
