'use strict';
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../../assets/opt-in-analytics.js'),'utf8');
function visit(route,initial=null){
 let stored=initial, network=[], page=[], handlers={}, location=new URL('https://www.nextgenzcentre.space'+route);
 const node=()=>({dataset:{},children:[],events:{},setAttribute(){},addEventListener(n,f){this.events[n]=f},append(...args){this.children.push(...args)},focus(){}});
 const document={currentScript:{dataset:{nextgenzGa4:'G-TESTQA123'}},documentElement:{lang:'en',setAttribute(){}},querySelectorAll:()=>[],querySelector:()=>null,head:{append(e){network.push(e.src)}},body:{append(...a){page.push(...a)}},referrer:'https://instagram.com/p/private?email=unsafe@example.com',cookie:'',createElement:node,addEventListener(n,f){(handlers[n]??=[]).push(f)}};
 const window={addEventListener(){}};
 vm.runInNewContext(source,{document,window,location,URL,URLSearchParams,localStorage:{getItem(){return stored},setItem(k,v){stored=v}}});
 const button=i=>page[0]?.children[3]?.children[i]?.events.click();
 const click=(href,apply=false)=>handlers.click?.forEach(fn=>fn({target:{closest:selector=>selector==='a[href]'?{href,dataset:apply?{ngAction:'apply'}:{}}:null}}));
 const events=()=>Array.from(window.dataLayer??[]).filter(x=>x[0]==='event').map(x=>[x[1],x[2]]);
 return {button,click,events,page,network,window};
}
const a=visit('/guides/winter-camp-malaysia/?utm_source=instagram&utm_medium=social&utm_campaign=unsafe%40example.com');
assert.equal(a.network.length,0);
a.click('https://wa.me/601167701210?text=unsafe');assert.equal(a.events().length,0);
a.button(0);assert.equal(a.network.length,0);
a.button(1);assert.equal(a.network.length,1);
assert.equal(a.events()[0][1].page_location,'https://www.nextgenzcentre.space/guides/winter-camp-malaysia/?utm_source=instagram&utm_medium=social');
assert.equal(a.events()[0][1].page_referrer,'https://instagram.com/');
a.click('https://wa.me/601167701210?text=unsafe');a.click('https://www.nextgenzcentre.space/#/registerasstudent');a.click('https://www.nextgenzcentre.space/registerasagent');
assert.deepEqual(a.events().map(x=>x[0]),['page_view','whatsapp_click','apply_now_click']);
assert(!JSON.stringify(a.events()).includes('unsafe'));
a.button(0);a.click('https://wa.me/601167701210');assert.equal(a.events().length,3);assert.equal(a.window['ga-disable-G-TESTQA123'],true);
for(const route of ['/portal-app.html','/student','/agent','/registerasstudent','/?open=admin','/#/registerasstudent','/guides/test.html?email=secret','/programmes/find/?q=secret']){
 const b=visit(route,'yes');assert.equal(b.network.length,0,route);assert.equal(b.page.length,0,route);
}
assert.equal(visit('/guides/ko/winter-camp-malaysia/','yes').network.length,1);
console.log('Analytics opt-in, private-route exclusions, URL sanitization, click events and opt-out passed.');
