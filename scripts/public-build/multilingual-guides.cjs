'use strict';
// Work after artwork and clean URL rewriting so a new gallery, CTA or source
// added to the reference survives every earlier stage of the static build.
const path = require('node:path');
const fs = require('node:fs');
const {load} = require('cheerio');
const {editions} = require('./edition-config.cjs');
const messages = require('./admissions-messages.json');
const root = path.resolve(__dirname,'../..');
const read = route=>load(fs.readFileSync(path.join(root,route),'utf8'));
const save = (route,$)=>fs.writeFileSync(path.join(root,route),$.html());
const placement = 'free-university-placement-malaysia.html';
const localRoutes = ['ar','zh'];

function destination(href,lang) {
  if(href==='/') return '/'+lang+'/';
  if(href==='/guides/how-to-study-in-malaysia.html')return '/'+lang+'/study-in-malaysia.html';
  if(!localRoutes.includes(lang)) return href;
  if(href==='/guides/english-courses-in-malaysia/')return '/guides/'+lang+'/english-courses-in-malaysia/';
  if(href.startsWith('/programmes/')){
    const route=href.replace('/programmes/','/programmes/'+lang+'/');
    const [file,id]=route.split('#');
    if(fs.existsSync(path.join(root,file))) {
      if(!id || read(file.endsWith('/')?file+'index.html':file)('[id="'+id+'"]').length)return route;
    }
  }
  return href;
}

function admissions(name,source,route,lang) {
  const $=read(route), master=read(source), dict=messages[name];
  const translate=key=>{
    if(!key||['/','.','·',...Object.values(editions).map(e=>e.name)].includes(key))return key;
    const value=dict[key]?.[lang];
    if(!value)throw Error('Missing '+route+' translation for '+key);
    return value;
  };
  const main=master('main');
  const consult=name==='placement'&&$('main a[href^="https://wa.me/"]').first().attr('href');
  const apply=$('main a[data-ng-action="apply"],main a[href*="registerasstudent"],main a[href*="?programme="]').first().attr('href');
  main.find('*').addBack().contents().each((_,node)=>{
    if(node.type!=='text')return;
    const key=node.data.trim();
    if(key)node.data=node.data.replace(key,()=>translate(key));
  });
  const heading=main.find('h1').text().trim();
  main.find('[aria-label]').each((_,node)=>{
    const el=master(node);
    el.attr('aria-label',el.is('a')?el.text().trim()+' · '+heading:
      el.is('section')?el.find('h2').first().text():heading);
  });
  main.find('a[href]').each((_,node)=>{
    const el=master(node),href=el.attr('href');
    if(href.startsWith('https://wa.me/')){
      const url=new URL(href);
      url.searchParams.set('text',heading+' — '+el.text().trim());
      el.attr('href',el.attr('data-ng-action')==='consult'&&consult?consult:url.href);
    }else if(el.attr('data-ng-action')==='apply'){
      if(!apply)throw Error('Missing application link '+route);
      el.attr('href',apply);
    }else el.attr('href',destination(href,lang));
  });
  if(name==='placement'){
    const nav=main.find('nav').first();
    for(const code of ['ko','ja','kk'])if(!nav.find('a[href="/'+code+'/'+placement+'"]').length){
      nav.append(' · ',master('<a>').attr('href','/'+code+'/'+placement).text(editions[code].name));
    }
  }
  $('main').replaceWith(main.toString());
  $('body').addClass('nz-split');
  $('link[href*="asia-placement.css"]').remove();
  master('link[rel=stylesheet]').each((_,node)=>{
    if(!$('link[href="'+master(node).attr('href')+'"]').length)$('head').append(master(node).toString());
  });
  master('script[src^="/assets/language-choice.js"],script[src^="/assets/nextgenz-motion.js"]').each((_,node)=>{
    const script=master(node);
    if(!$('script[src="'+script.attr('src')+'"]').length)$('head').append(script.toString());
  });
  save(route,$);
}
for(const lang of Object.keys(editions).filter(l=>l!=='en')){
  admissions('placement','services/'+placement,lang+'/'+placement,lang);
  if(!localRoutes.includes(lang)){
    const shell=read('guides/how-to-study-in-malaysia.html');
    const localized=read(lang+'/'+placement);
    for(const selector of ['header[data-site-header]','#ng-site-footer','.nz-skip']){
      shell(selector).replaceWith(localized(selector).toString());
    }
    shell('main [data-ng-action="apply"]').attr('href','/?programme='+encodeURIComponent(messages.study[shell('h1').first().text().trim()][lang])+'#/registerasstudent');
    shell('main [data-ng-action="consult"]').removeAttr('href');
    save(lang+'/study-in-malaysia.html',shell);
  }
  admissions('study','guides/how-to-study-in-malaysia.html',lang+'/study-in-malaysia.html',lang);
}

// Search-intent additions run on English documents after the catalogue has
// already been translated. Carry those same source sections and links across.
const additions=[
  ['subjects/bachelor-law-malaysia.html','#law-llb-guide','.article',{
    zh:['马来西亚法学学士（LLB）选读指南','法学、法律与商科联合学位及伊斯兰法学位的执业路径不同。请比较正式学位名称和入学要求，并向计划执业地确认资格认可情况。','例如，马来亚大学另设','法学学士课程','。官网介绍学制为全日制四年。这只是官方参考，并非目录新增的已核实课程。国际招生和费用请向大学确认。'],
    ar:['اختيار بكالوريوس القانون في ماليزيا (LLB)','تختلف المسارات المهنية لبكالوريوس القانون والدرجة المشتركة في القانون والتجارة والشريعة. قارن مسمى الدرجة وشروط القبول وتحقق من الاعتراف بها في بلد مزاولة المهنة.','تنشر جامعة مالايا مثلاً صفحة مستقلة عن','برنامج بكالوريوس القانون','ومدته أربع سنوات بدوام كامل. هذا مرجع رسمي وليس إضافة موثقة إلى دليلنا. تأكد من إتاحة البرنامج للطلاب الدوليين ورسومه لدى الجامعة.']
  }],
  ['courses/um/bachelor-of-pharmacy-e05de2.html','#farmasi-um','.nz-sources',{
    zh:['马来亚大学药学荣誉学士（Farmasi UM）','马来亚大学药学院开设药学荣誉学士课程。申请前请向学校确认国际学生入学条件、学制、费用及入学时间。','请查阅','马来亚大学药学院','公布的正式学位名称，参阅','学院介绍','了解四年制课程，并通过','官方招生页面','核实最新入学时间和申请要求。目录费用仅供参考。'],
    ar:['بكالوريوس الصيدلة مع مرتبة الشرف بجامعة مالايا (Farmasi UM)','تقدم كلية الصيدلة هذا البرنامج. تحقق من شروط قبول الطلاب الدوليين والمدة والرسوم ومواعيد الالتحاق قبل التقديم.','توضح','كلية الصيدلة بجامعة مالايا','المسمى الرسمي للدرجة، وتعرض','نبذة الكلية','تفاصيل البرنامج الممتد لأربع سنوات. راجع','صفحة القبول الرسمية','لأحدث المواعيد والشروط. الرسوم في الدليل استرشادية.']
  }],
  ['english-language-centres.html','.ps-scenes','main',{
    zh:['走进英语课堂','教师在课堂上提供反馈','比较英语课表 →','课堂外的英语实践','探索实用英语课程 →','与顾问比较上课时间','查看英语课表 →'],
    ar:['داخل صف اللغة الإنجليزية','ملاحظات المدرّس أثناء الحصة','قارن الجداول الدراسية ←','استخدام الإنجليزية خارج الصف','استكشف دورات الإنجليزية العملية ←','مقارنة الجداول مع مستشار','عرض مواعيد الدروس ←']
  }]
];
for(const lang of localRoutes){
  const prefix='programmes/'+lang+'/';
  for(const [file,selector,parent,copy] of additions){
    const $=read(prefix+file), en=read('programmes/'+file), block=en(selector).first();
    const container=$(parent).first();
    if(!block.length||!container.length)throw Error('Missing catalogue container '+file);
    let index=0;
    // Walk inline links and surrounding prose in document order.
    function translateBlock(node){
      if(node.type==='text' && node.data.trim()){
        node.data=node.data.replace(node.data.trim(),copy[lang][index++]);
      }else for(const child of node.children || [])translateBlock(child);
    }
    translateBlock(block[0]);
    if(index!==copy[lang].length)throw Error('Review translated section '+file);
    block.find('a').each((_,a)=>en(a).attr('href',destination(en(a).attr('href'),lang)));
    if(block.is('[aria-label]'))block.attr('aria-label',copy[lang][0]);
    $(selector).remove();
    if(parent==='.nz-sources'){
      const reference=container.children('a').eq(2);
      const links=block.find('a').toArray().map(a=>{
        const link=en(a),href=link.attr('href');
        container.children('a').filter((_,n)=>$(n).attr('href')===href).remove();
        return link.toString();
      });
      reference.after(' '+links.join(' '));
    }
    if(parent==='main')container.append(block.toString());
    else container.prepend(block.toString());
    save(prefix+file,$);
  }
  for(const file of ['index.html','subjects/index.html','levels/bachelor.html','universities/um.html','subjects/bachelor-pharmacy-malaysia.html']){
    const $=read(prefix+file), en=read('programmes/'+file);
    $('main .ng-search-context').remove();
    en('main .ng-search-context a').each((_,a)=>{
      const href=en(a).attr('href'),law=href.includes('bachelor-law');
      const label=lang==='zh'?(law?'比较马来西亚法学学士（LLB）课程':'马来亚大学药学荣誉学士课程') :
        (law?'قارن برامج بكالوريوس القانون في ماليزيا':'بكالوريوس الصيدلة مع مرتبة الشرف في جامعة مالايا');
      en(a).attr('href',destination(href,lang)).text(label);
      $('main').append(en(a).parent().toString());
    });
    save(prefix+file,$);
  }
}
