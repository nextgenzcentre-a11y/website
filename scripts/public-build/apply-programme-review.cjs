// Targeted review overlay for the checked-in public catalogue. No raw-data mutation,
// route changes, or rebuilding unrelated historical pages.
const fs=require('node:fs'), path=require('node:path'), {load}=require('cheerio');
const root=path.resolve(__dirname,'../..');
const ledger=require('../../programmes/catalogue-review-pilot.json');
const links=require('../../programmes/finder-links.json');
const byPath=new Map();
for(const [code,group] of Object.entries(ledger)) for(const [key,rec] of Object.entries(group)){
 const route=links[code]?.[key]; if(!route) throw Error('Missing reviewed route '+code+':'+key);
 for(const lang of ['en','ar','zh']){
  const address=lang==='en'?route:route.replace('/programmes/','/programmes/'+lang+'/');
  byPath.set(address,{rec,lang});
 }
}
const copy={
 en:['Reviewed programme evidence','Exact award reference','Source reviewed','Official programme source','Additional official source','Obtain a current written fee breakdown before paying.'],
 ar:['معلومات البرنامج المراجعة','مرجع الشهادة المحددة','تاريخ مراجعة المصدر','المصدر الرسمي للبرنامج','مصدر رسمي إضافي','اطلب تفاصيل الرسوم الحالية مكتوبة قبل الدفع.'],
 zh:['已核查的课程信息','具体学位参考','来源核查日期','课程官方来源','其他官方来源','付款前请索取最新书面费用明细。']
};
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function card(rec,lang){
 const extra=['campus_display','accreditation_display','qualification_check'].filter(k=>rec[k]).map(k=>'<p>'+esc(rec[k][lang])+'</p>').join('');
 const scholarship=rec.scholarship?'<aside class="catalogue-scholarship"><p>'+esc(rec.scholarship.text[lang])+'</p><p><a href="'+esc(rec.scholarship.source)+'" rel="noopener noreferrer">'+({en:'Official scholarship terms',ar:'الشروط الرسمية للمنحة',zh:'官方奖学金条款'}[lang])+'</a></p></aside>':'';
 const c=copy[lang], sources=[rec.source,...rec.source_links].map((u,i)=>'<a href="'+esc(u)+'" rel="noopener noreferrer">'+c[i?4:3]+'</a>').join(' · ');
 return '<section class="catalog-note catalogue-review" data-review-state="'+esc(rec.state)+'" data-review-confidence="'+esc(rec.confidence)+'"><h3>'+c[0]+'</h3><p>'+c[1]+': <bdi data-original-award="true" lang="en" dir="ltr">'+esc(rec.award)+'</bdi></p><p>'+esc(rec.fee[lang])+'</p><p>'+esc(rec.intake[lang])+'</p>'+(rec.estimate?'<p>'+esc(rec.estimate[lang])+'</p>':'')+extra+scholarship+'<p>'+c[2]+': '+esc(rec.reviewed)+'</p><p>'+sources+'</p><p>'+c[5]+'</p></section>';
}
function feeNode($,node,rec,lang){
 const a=node.find('a[data-ng-action="fee"]').first().toString();
 const ml=node.find('.mobile-fee-label').first();if(rec.total_payable_myr&&ml.length)ml.text(({en:'Total cost reference',ar:'مرجع إجمالي التكلفة',zh:'总费用参考'}[lang])+' · ');
 const label=ml.toString();
 node.html(label+esc(rec.fee[lang])+(a?' · '+a:''));
}
function* files(dir){for(const n of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,n.name);if(n.isDirectory())yield* files(f);else if(n.name.endsWith('.html'))yield f;}}
let courses=0,lists=0,rows=0;
for(const file of files(path.join(root,'programmes'))){
 const route='/'+path.relative(root,file).replaceAll(path.sep,'/');
 const lang=route.startsWith('/programmes/ar/')?'ar':route.startsWith('/programmes/zh/')?'zh':'en';
 const raw=fs.readFileSync(file,'utf8');
 const detail=byPath.get(route);
 const relevant=detail||[...byPath.keys()].some(k=>raw.includes('href="'+k+'"'))||route==='/programmes/find/index.html';
 if(!relevant)continue;
 const $=load(raw);let changed=false;
 if(detail){
  const {rec}=detail, facts=$('main .catalog-fact');
  if(facts.length<6)throw Error('Course facts missing '+route);
  feeNode($,facts.eq(4).children('span').first(),rec,lang);
  facts.eq(5).children('span').first().text(rec.intake[lang]);
  $('main .catalogue-review').remove();
  const before=$('main .catalog-note').filter((_,n)=>/Finder-listed tuition is indicative|رسوم الدليل هي أرقام مرجعية|目录学费仅供参考/.test($(n).text())).first();
  if(before.length) before.replaceWith(card(rec,lang)); else facts.last().parent().after(card(rec,lang));
  courses++;changed=true;
 }
 // Existing row markup uses the exact detail href; only replace that row's fee.
 $('main a[href]').each((_,a)=>{
  let match=byPath.get($(a).attr('href')); if(!match)return;
  const li=$(a).closest('li'), tr=$(a).closest('tr');
  if(li.length){
   const f=li.find('.fee,small').filter((_,n)=>$(n).find('a[data-ng-action="fee"]').length).first();
   if(f.length&&!f.attr('data-ng-reviewed')){feeNode($,f,match.rec,lang);f.attr('data-ng-reviewed','true');rows++;changed=true;}
  }else if(tr.length){
   const cell=tr.children('td').filter((_,n)=>$(n).find('a[data-ng-action="fee"]').length).first();
   if(cell.length&&!cell.attr('data-ng-reviewed')){feeNode($,cell,match.rec,lang);cell.attr('data-ng-reviewed','true');rows++;changed=true;}
  }
 });
 if(route==='/programmes/find/index.html'){
  const tag=$('#ng-find-data');const entries=JSON.parse(tag.html());let count=0;
  for(const e of entries){const rec=ledger[e.s]?.[e.n];if(rec){e.f=rec.fee.en;e.i=rec.intake.en;count++;}}
  if(count!==byPath.size/3)throw Error('Standalone finder record mismatch '+count);
  tag.text(JSON.stringify(entries).replace(/</g,'\\u003c'));changed=true;
 }
 if(changed){
  const hasTotal=t=>t.includes('Indicative international total payable')||t.includes('إجمالي تقديري للطلاب الدوليين')||t.includes('国际学生预计总应付费用');
  const heading={en:'Fee or total cost reference',ar:'مرجع الرسوم أو إجمالي التكلفة',zh:'学费或总费用参考'}[lang];
  if(hasTotal($('main').text()))$('main .catalog-list-labels span:last-child').text(heading);
  $('main table.catalog-table').each((_,table)=>{const t=$(table);if(hasTotal(t.text()))t.find('thead th:last-child').text(heading);});
  fs.writeFileSync(file,$.html());if(!detail)lists++;}
}
if(courses!==byPath.size)throw Error('Expected reviewed course routes '+byPath.size+', got '+courses);
console.log('Programme review pilot: '+courses+' course pages, '+lists+' list pages, '+rows+' list rows; routes unchanged.');
