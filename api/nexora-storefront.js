// Headless Shopify Storefront API bridge. Public token is configured in Vercel, never Admin credentials.
const endpoint = 'https://i8vb-nt4gax-a9.myshopify.com/api/2026-10/graphql.json';
const operations = {
 Catalogue: "query Catalogue($after:String) @inContext(country:MY){products(first:24,after:$after){pageInfo{hasNextPage endCursor}nodes{id title handle onlineStoreUrl productType description availableForSale featuredImage{url altText} media(first:3){nodes{__typename ... on Video{sources{url mimeType} previewImage{url}} ... on MediaImage{image{url altText}}}} variants(first:10){nodes{id title availableForSale price{amount currencyCode}}}}}}",
 SavedBag: "query SavedBag($ids:[ID!]!) @inContext(country:MY){nodes(ids:$ids){... on ProductVariant{id title availableForSale price{amount currencyCode} product{title handle featuredImage{url altText}}}}}",
 Checkout: "mutation Checkout($input:CartInput!){cartCreate(input:$input){cart{checkoutUrl totalQuantity} userErrors{message}}}"
};
// Accept the previous cached catalogue client without widening the operation allowlist.
const legacyCatalogue=operations.Catalogue.replace('handle onlineStoreUrl productType','handle productType');
const validId = id => typeof id === 'string' && /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id);
module.exports = async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json; charset=utf-8');
 if(req.method!=='POST'&&req.method!=='GET'){res.setHeader('Allow','GET, POST');return res.status(405).json({errors:[{message:'POST required'}]});}
 let b=req.method==='GET'?{query:operations.Catalogue,variables:{after:null}}:req.body;
 try{if(typeof b==='string')b=JSON.parse(b)}catch{return res.status(400).json({errors:[{message:'Invalid JSON'}]})}
 if(!b||typeof b.query!=='string'||b.query.length>3000)return res.status(400).json({errors:[{message:'Invalid request'}]});
 const op=b.query.match(/^(query|mutation) (Catalogue|SavedBag|Checkout)\b/)?.[2];
 if(!op||(b.query!==operations[op]&&!(op==='Catalogue'&&b.query===legacyCatalogue)))return res.status(400).json({errors:[{message:'Unsupported operation'}]});
 const v=b.variables||{};let variables;
 if(op==='Catalogue'){if(v.after!=null&&(typeof v.after!=='string'||v.after.length>2000))return res.status(400).json({errors:[{message:'Invalid cursor'}]});variables={after:v.after||null};}
 if(op==='SavedBag'){if(!Array.isArray(v.ids)||v.ids.length>20||!v.ids.every(validId))return res.status(400).json({errors:[{message:'Invalid variants'}]});variables={ids:v.ids};}
 if(op==='Checkout'){const lines=v.input?.lines;if(!Array.isArray(lines)||!lines.length||lines.length>40||!lines.every(x=>validId(x.merchandiseId)&&Number.isInteger(x.quantity)&&x.quantity>=1&&x.quantity<=20)||new Set(lines.map(x=>x.merchandiseId)).size!==lines.length)return res.status(400).json({errors:[{message:'Invalid cart'}]});variables={input:{lines:lines.map(({merchandiseId,quantity})=>({merchandiseId,quantity})),buyerIdentity:{countryCode:'MY'}}};}
 const token=process.env.NEXORA_STOREFRONT_PUBLIC_TOKEN;
 if(!token)return res.status(503).json({errors:[{message:'Storefront configuration pending'}]});
 const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),12000);
 try{const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','X-Shopify-Storefront-Access-Token':token},body:JSON.stringify({query:operations[op],variables}),signal:ctrl.signal,redirect:'error'});if(!response.ok)return res.status(502).json({errors:[{message:'Shopify storefront unavailable'}],upstreamStatus:response.status});const result=await response.json();return res.status(200).json(result)}
 catch{return res.status(502).json({errors:[{message:'Shopify storefront unavailable'}]})}finally{clearTimeout(timer)}
};
