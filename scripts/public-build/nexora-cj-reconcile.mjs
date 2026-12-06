// One-time, production-build-only CJ reconciliation. No purchase or order endpoints.
// Credential stays in Vercel; never print the raw API response or auth token.
const guard='NEXORA_CJ_CONNECT_EXISTING_20261206';
const items=[
 ['10618682442023','52903238533415','CJNS110086905EV'],
 ['10618682638631','52903238959399','CJNS117106801AZ'],
 ['10618682802471','52903239713063','CJNS140418401AZ'],
 ['10622425137447','52924858990887','CJBHNSNS10068-Black'],
 ['10622425170215','52924859023655','CJYD228090802BY'],
 ['10622425202983','52924861088039','CJQC206507501AZ'],
 ['10622425235751','52924861120807','CJBJ215408601AZ']
];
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
async function main(){
 if(process.env.VERCEL_ENV!=='production'||process.env.VERCEL_GIT_COMMIT_REF!=='mai'||!str(process.env.VERCEL_GIT_COMMIT_MESSAGE).startsWith(guard)){report({status:'skipped: not authorized one-time production commit'});return;}
 if(!process.env.CJ_API_KEY){report({status:'blocked: missing CJ credential'});return;}
 const auth=await cj('/authentication/getAccessToken',{apiKey:process.env.CJ_API_KEY.trim()});
 token=auth?.accessToken;if(!token)throw Error('CJ access token absent');
 const shops=await cj('/shop/getShops');
 const matching=(Array.isArray(shops)?shops:[]).filter(s=>str(s.type).toLowerCase()==='shopify'&&Number(s.status)===1&&[s.name,s.aliasName].some(n=>['nexora','i8vb-nt4gax-a9','i8vb-nt4gax-a9.myshopify.com'].includes(str(n).trim().toLowerCase())));
 if(matching.length!==1)throw Error('Expected one authorized Nexora Shopify store');
 const shopId=str(matching[0].id);if(!shopId)throw Error('Shop id missing');
 const qp=new URLSearchParams({shopId});for(const [id] of items)qp.append('platformProductIds',id);
 const detail=await cj('/shop/product/queryDetail?'+qp);
 if(!Array.isArray(detail))throw Error('Unexpected CJ shop details');
 const connectionPath='/product/conn/connection';
 const getConnections=async()=>{const out=await cj(connectionPath+'?'+new URLSearchParams({shopId,page:'1',pageSize:'100'}));if(!Array.isArray(out?.list)||Number(out.total)>100)throw Error('Incomplete connection list');return out.list};
 const existing=await getConnections();
 report({status:'authenticated',shop:'Nexora',knownProducts:detail.length,existingConnections:existing.length});
 let connected=0;let skipped=0;
 for(const [pid,vid,sku] of items){
   const result={sku,platformProductId:pid,platformVariantId:vid};
   try{
     const sp=detail.find(p=>str(p.platformProductId)===pid);
     const sv=sp?.variants?.find(v=>str(v.platformVariantId)===vid&&str(v.platformVariantSku)===sku);
     if(!sv||str(sp.shopId)!==shopId)throw Error('Shop product or exact variant not verified');
     const product=await cj('/product/query?'+new URLSearchParams({variantSku:sku,features:'enable_video'}));
     const variants=(product?.variants||[]).filter(v=>v.variantSku===sku&&str(v.pid)===str(product.pid));
     if(variants.length!==1||!variants[0].vid||!product.pid)throw Error('Exact CJ SKU not found');
     const v=variants[0];result.cjVariantId=str(v.vid);result.cjProductId=str(product.pid);
     result.variantName=str(v.variantNameEn||v.variantKey).slice(0,120);
     result.image=publicPhoto(v.variantImage);
     result.gallery=(Array.isArray(product.productImageSet)?product.productImageSet:[]).map(publicPhoto).filter(Boolean).slice(0,4);
     result.costUSD=Number(v.variantSellPrice);
     const old=existing.filter(x=>str(x.platformProductId)===pid&&str(x.platformVariantId)===vid);
     if(old.length&&(old.length!==1||str(old[0].cjVariantId)!==str(v.vid)||str(old[0].cjProductId)!==str(product.pid)))throw Error('Existing mapping differs; preserved');
     result.cjInventoryMode=str(sv.inventoryItemStatus);
     const stock=await cj('/product/stock/queryByVid?'+new URLSearchParams({vid:str(v.vid)}));
     if(!Array.isArray(stock))throw Error('Unrecognized inventory response');
     const cn=stock.filter(x=>x.countryCode==='CN'&&String(x.vid)===String(v.vid));
     result.stock=cn.map(x=>({total:Number(x.totalInventoryNum),cj:Number(x.cjInventoryNum),factory:Number(x.factoryInventoryNum)}));
     const rates=await cj('/logistic/freightCalculate',{startCountryCode:'CN',endCountryCode:'MY',products:[{vid:str(v.vid),quantity:1}]});
     const valid=(Array.isArray(rates)?rates:[]).filter(x=>typeof x.logisticName==='string'&&x.logisticPrice!=null&&Number.isFinite(Number(x.totalPostageFee??x.logisticPrice))&&Number(x.totalPostageFee??x.logisticPrice)>=0);
     result.options=valid.map(x=>({name:str(x.logisticName).slice(0,70),usd:Number(x.totalPostageFee??x.logisticPrice),days:str(x.logisticAging).slice(0,30)}));
     if(old.length){
       const current=valid.find(x=>str(x.logisticName)===str(old[0].logistics));
       if(current){result.shippingUSD=Number(current.totalPostageFee??current.logisticPrice);result.delivery=str(current.logisticAging);}
       result.status='already connected';result.logistics=old[0].logistics;connected++;report(result);continue;
     }
     const allowed=new Set(['cjpacket asia ordinary','cjpacket ordinary','cjpacket air ordinary','cjpacket fast ordinary','yunexpress ordinary','cjpacket ordinary e']);
     const rate=valid.filter(x=>allowed.has(str(x.logisticName).trim().toLowerCase())).sort((a,b)=>Number(a.totalPostageFee??a.logisticPrice)-Number(b.totalPostageFee??b.logisticPrice))[0];
     if(!rate)throw Error('No verified ordinary Malaysia shipping route available');
     if(!cn.some(x=>Number(x.totalInventoryNum)>0))throw Error('No positive China inventory verified');
     result.shippingUSD=Number(rate.totalPostageFee??rate.logisticPrice);
     result.delivery=str(rate.logisticAging).slice(0,50);
     result.logistics=rate.logisticName;
     await cj(connectionPath,{shopId,defaultArea:1,logistics:rate.logisticName,cjProductId:str(product.pid),platformProductId:pid,sourceCountryCode:'CN',sourceCountry:'China',targetCountryCode:'MY',targetCountry:'Malaysia',variantList:[{cjVariantId:str(v.vid),platformVariantId:vid}]});
     const check=await cj(connectionPath+'?'+new URLSearchParams({shopId,platformProductId:pid,platformVariantId:vid,page:'1',pageSize:'10'}));
     const verified=check?.list?.some(x=>str(x.shopId)===shopId&&str(x.platformProductId)===pid&&str(x.platformVariantId)===vid&&str(x.cjVariantId)===str(v.vid)&&str(x.cjProductId)===str(product.pid));
     if(!verified)throw Error('Connection write not confirmed by readback');
     result.status='connected and verified';connected++;
   }catch(e){result.status='blocked';result.reason=String(e.message).slice(0,100);skipped++}
   report(result);
 }
 report({status:'finished',connected,blocked:skipped,total:items.length});
}
async function testCart(){
 const q='mutation Checkout($input:CartInput!){cartCreate(input:$input){cart{checkoutUrl totalQuantity} userErrors{message}}}';
 const input={lines:[{merchandiseId:'gid://shopify/ProductVariant/52903239713063',quantity:1}],buyerIdentity:{countryCode:'MY'}};
 try{
 const r=await fetch('https://www.nextgenzcentre.space/api/nexora-storefront',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:{input}}),signal:AbortSignal.timeout(15000),redirect:'error'});
 const d=await r.json();const p=d.data?.cartCreate;let host=null;try{host=new URL(p?.cart?.checkoutUrl).hostname}catch{}
 report({checkoutTest:true,http:r.status,quantity:p?.cart?.totalQuantity??0,checkoutHost:host,errors:(p?.userErrors??[]).map(x=>str(x.message).slice(0,150)),passed:r.ok&&p?.cart?.totalQuantity===1&&!!host&&!p?.userErrors?.length});
 }catch{report({checkoutTest:true,passed:false,reason:'Checkout test request failed'})}
}
main().catch(e=>report({status:'blocked',reason:String(e.message).slice(0,100)})).finally(async()=>{if(process.env.VERCEL_ENV==='production'&&process.env.VERCEL_GIT_COMMIT_REF==='mai'&&str(process.env.VERCEL_GIT_COMMIT_MESSAGE).startsWith(guard))await testCart()});
