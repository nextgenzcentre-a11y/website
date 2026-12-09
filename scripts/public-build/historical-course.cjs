'use strict';

const {esc,cataloguePath} = require('./public-theme.cjs');
const iukl = require('../../programmes/finder-links.json').IUKL;
const path = iukl['Master of Science in Water Resources'];
const alternative = iukl['Master of Civil Engineering (By Research)'];
const source = 'https://www2.mqa.gov.my/MQR/english/epapar_print.cfm?NoRujA=MQA%2FFA1905&idakrkp=7604';

const text = {
  en:{
    status:'Historical listing',
    notice:'The Malaysian Qualifications Register records 2 April 2026 as the cessation date for this degree (MQA/FA1905). This page is for reference, not a current intake or tuition offer.',
    context:'The former 47-credit award is distinct from KLUST’s Master of Civil Engineering by Research. KLUST lists hydraulics and water resources among the possible research areas for that separate degree.',
    source:'View the Malaysian Qualifications Register record',
    alternative:'Explore the Civil Engineering research master’s',
  },
  ar:{
    status:'إدراج للأرشيف',
    notice:'يسجّل السجل الماليزي للمؤهلات 2 أبريل 2026 تاريخاً لإيقاف هذا البرنامج (MQA/FA1905). هذه الصفحة للرجوع فقط، ولا تعرض قبولاً حالياً أو رسوماً حالية.',
    context:'يختلف هذا المؤهل السابق المؤلف من 47 ساعة معتمدة عن ماجستير الهندسة المدنية البحثي في KLUST. وتذكر الجامعة الهيدروليكا والموارد المائية ضمن مجالات البحث الممكنة في ذلك البرنامج المنفصل.',
    source:'اطّلع على سجل المؤهل الماليزي',
    alternative:'استكشف الماجستير البحثي في الهندسة المدنية',
  },
  zh:{
    status:'历史课程',
    notice:'马来西亚资格注册系统记载，本学位的停办日期为2026年4月2日（MQA/FA1905）。本页仅供查阅，不代表当前招生或收费。',
    context:'这项曾设的47学分学位与KLUST的土木工程研究型硕士不同。校方在后一学位中列出水力学与水资源等可选研究方向。',
    source:'查看马来西亚资格注册记录',
    alternative:'查看土木工程研究型硕士',
  },
};

function historicalCourse($,main,url,lang){
  if(url!==path) return;
  const t=text[lang];
  const body=main.find('.nz-course-body');
  if(body.length!==1) throw Error('Historical course template is missing: '+url);
  main.find('.nz-actions,.nz-course-facts,.nz-fee-note').remove();
  body.children('.nz-course-block').remove();
  body.prepend(`<section class="nz-course-block" data-course-status="historical" aria-labelledby="course-status">
    <h2 id="course-status">${esc(t.status)}</h2><p>${esc(t.notice)}</p><p>${esc(t.context)}</p>
    <nav class="nz-card-links"><a href="${esc(source)}">${esc(t.source)}</a><a href="${esc(cataloguePath(alternative,lang))}">${esc(t.alternative)}</a></nav>
  </section>`);
  $('meta[name="description"],meta[property="og:description"]').attr('content',t.notice);
  $('script[type="application/ld+json"]').each((_,node)=>{
    const tag=$(node), data=JSON.parse(tag.text());
    if(data['@type']==='WebPage')tag.text(JSON.stringify({...data,description:t.notice}).replace(/</g,'\\u003c'));
  });
}

function markHistoricalLinks($,main,lang){
  const href=cataloguePath(path,lang);
  main.find('a[href]').filter((_,node)=>[href,path].includes($(node).attr('href'))).each((_,node)=>{
    const row=$(node).closest('li');
    const fee=row.children('.fee');
    if(fee.length) fee.text(text[lang].status);
  });
}

function markHistoricalFinder($){
  const tag=$('#ng-find-data');
  if(tag.length!==1) throw Error('Programme finder data is missing');
  const data=JSON.parse(tag.text()), item=data.find(row=>row.d===path);
  if(!item) throw Error('Historical course could not be located in the finder');
  item.historical=true;
  delete item.f;
  tag.text(JSON.stringify(data).replace(/</g,'\\u003c'));
  $('script[src*="/programmes/site-assets/find-course.js"]').attr('src','/programmes/site-assets/find-course.js?v=20261210-status');
}

module.exports={historicalCourse,markHistoricalLinks,markHistoricalFinder};
