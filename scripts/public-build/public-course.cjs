const {esc,media,cataloguePath,origin} = require('./public-theme.cjs');
const {courseEvidence} = require('./course-evidence.cjs');
const {translateText} = require('./catalog-locales.cjs');
const names = require('../../programmes/catalogue-search-details.json').universities;
const labels = {
 en:['Tuition reference','Duration','Study mode','Intake','Programme overview','Course content','Entry requirements','Career opportunities','Application and student visa','Related programmes','University sources and programme notes','Course-specific questions','Illustration of student learning','Before you apply','How to apply in Malaysia','Student visa and EMGS guide','Explore this university','All programmes','Consult on WhatsApp','Apply Now','Course finder','Entry and visa checklist','Reference fees may vary by intake. Ask for the billing period, taxes and additional charges.','Programme details','Home','University programme information'],
 ar:['الرسوم الدراسية المرجعية','المدة','نمط الدراسة','مواعيد الالتحاق','نبذة عن البرنامج','محتوى البرنامج','شروط القبول','الفرص المهنية','التقديم وتأشيرة الطالب','برامج ذات صلة','مصادر الجامعة وملاحظات البرنامج','أسئلة خاصة بالبرنامج','رسم توضيحي للتعلم الجامعي','قبل التقديم','كيفية التقديم للدراسة في ماليزيا','دليل تأشيرة الطالب وEMGS','استكشف برامج الجامعة','جميع البرامج','استشارة عبر واتساب','قدّم الآن','البحث عن البرامج','قائمة متطلبات القبول والتأشيرة','قد تختلف الرسوم حسب دفعة الالتحاق. استفسر عن فترة السداد والضرائب والرسوم الإضافية.','تفاصيل البرنامج','الرئيسية','معلومات البرنامج الجامعي'],
 zh:['学费参考','学制','学习形式','入学时间','课程概览','课程内容','入学要求','职业发展','入学申请与学生签证','相关课程','院校资料与课程说明','课程申请常见问题','大学学习场景示意图','申请前须知','如何申请到马来西亚留学','学生签证与 EMGS 指南','查看该大学的课程','所有课程','通过 WhatsApp 咨询','立即申请','查找课程','入学与签证清单','参考学费可能随入学批次变化。请确认计费周期、税费和其他费用。','课程详情','首页','大学课程资料']
};
// Do not present generic catalogue prompts as a university’s curriculum,
// admission requirements or career outcomes. Actual evidence remains visible;
// legacy facts and useful application guidance are preserved below.
const pendingCopy = {
  en: 'Programme-specific information not shown here should be confirmed with the university for your intake.',
  ar: 'تحقّق مع الجامعة من التفاصيل الخاصة بالبرنامج التي لا تظهر هنا قبل اختيار دفعة الالتحاق.',
  zh: '此页未列出的课程具体信息，请按计划入学批次向校方确认。'
};
function coursePage($, pathname, lang, entry, record) {
  const l=labels[lang], e=courseEvidence(pathname,lang);
  if(!e||!l) throw Error('Missing programme data '+pathname);
  const main=$('main'), oldLinks=new Map();
  main.find('a[href]').each((_,n)=>{const a=$(n), href=a.attr('href');if(!oldLinks.has(href))oldLinks.set(href,{name:a.text().trim(),cls:a.attr('class')});});
  const title=translateText(record.title,lang), institution=translateText(names[record.code],lang);
  const fee=main.find('.catalog-fact').eq(4).children('span').first();
  const tuition=fee.html();
  const oldIntake=main.find('.catalog-fact').eq(5).children('span').first().text();
  const join=$('main a[data-ng-action="apply"]').first().attr('href');
  const consult=$('main a[data-ng-action="consult"]').first().attr('href');
  if(!tuition || !join || !consult || !oldIntake)throw Error('Missing source facts or CTA '+pathname);
  const home=lang==='en'?'/':'/'+lang+'/', uni=cataloguePath('/programmes/universities/'+record.code.toLowerCase()+'.html',lang);
  const official=main.find('.catalog-verified:not(.catalog-source-check)').first(), special=main.find('section.catalog-wide[id], .catalog-grouped-note, .catalog-group-notice');
  const facts=[[l[0],tuition],[l[1],esc(e.duration)],[l[2],esc(e.mode)],[l[3],esc(e.intake||translateText(oldIntake,lang))]];
  const cta=`<div class="nz-actions"><a class="nz-action" data-ng-action="consult" href="${esc(consult)}">${l[18]}</a><a class="nz-action nz-secondary" data-ng-action="apply" href="${esc(join)}">${l[19]}</a></div>`;
  const grouped=main.find('[class*="grouped"],[class*="group-note"]').first();
  const note=official.length?official.toString():'';
  const details=(id,title,body)=>`<section id="${id}" class="nz-course-block"><h2>${title}</h2><p>${esc(body)}</p></section>`;
  const reviewedDetails=(id,label,key)=>e.basis[key]==='official'?details(id,label,e[key]):'';
  const makeLink=(url,name)=>`<a href="${esc(url)}">${esc(name)}</a>`;
  const links=[...oldLinks].filter(([href])=>/\/(?:courses|universities|topics|levels|subjects)\//.test(href) && href!==uni);
  const remaining=[...oldLinks].filter(([href])=>!href.startsWith('#') && !href.includes('wa.me') && !href.includes('registerasstudent') && href!==uni && !links.some(([u])=>u===href));
  const realDetails=`<div class="nz-sources">${note}${special.not(grouped).map((_,n)=>$.html(n)).get().join('')}${remaining.map(([href,v])=>makeLink(href,translateText(v.name,lang))).join(' ')}${e.sourceUrl&&!remaining.some(([href])=>href===e.sourceUrl)?makeLink(e.sourceUrl,l[25]):''}</div>`;
  const editions=main.find('#ng-language-editions').toString();
  const content=`<article class="nz-course"><header class="nz-course-hero"><div class="nz-course-intro"><nav class="nz-crumb" aria-label="${l[23]}">${makeLink(home,l[24])} › ${makeLink(cataloguePath('/programmes/',lang),l[17])}</nav><a class="nz-institution" href="${esc(uni)}">${esc(institution)}</a><h1>${esc(title)}</h1>${cta}</div><figure>${media(entry,lang,'(max-width: 710px) 94vw, (max-width: 1200px) 45vw, 525px',true)}<figcaption>${l[12]}</figcaption></figure></header>
<div class="nz-course-body"><dl class="nz-course-facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="nz-fee-note">${l[22]}</p>
${reviewedDetails('overview',l[4],'overview')}${grouped.length?grouped.toString():''}
${reviewedDetails('course-content',l[5],'curriculum')}${reviewedDetails('entry-requirements',l[6],'entry')}${reviewedDetails('careers',l[7],'careers')}
${e.basis.curriculum!=='official'||e.basis.entry!=='official'?'<p class="nz-fee-note" data-course-information="confirm">'+esc(pendingCopy[lang])+'</p>':''}
<section id="programme-applicant-guidance" class="nz-course-block"><h2>${l[8]}</h2><nav class="nz-card-links">${makeLink(['ar','zh'].includes(lang)?'/'+lang+'/study-in-malaysia.html':'/guides/how-to-study-in-malaysia.html',l[14])}${makeLink('/guides/malaysia-student-visa-emgs-guide.html',l[15])}</nav>
<details id="university-sources"><summary id="${official.length?'course-sources':'verified-facts-heading'}">${l[10]}</summary>${realDetails}</details></section>
<section class="nz-course-block"><h2>${l[9]}</h2><nav class="nz-card-links">${links.map(([href,v])=>makeLink(href,translateText(v.name,lang))).join('')}${makeLink(uni,l[16])}</nav></section>${cta}${editions}</div></article>`;
  main.html(content);
  // Search-intent may have copied the finder intake into the English snippet.
  // Do not leave a conflicting date when the course has a reviewed source.
  if (lang==='en' && e.intake && e.intake!==oldIntake) {
    const oldSnippet='Intake reference: '+oldIntake.trim()+'. ';
    $('meta[name="description"],meta[property="og:description"]').each((_,el)=>{
      const tag=$(el), desc=tag.attr('content');
      if (desc?.includes(oldSnippet)) tag.attr('content',desc.replace(oldSnippet,''));
    });
  }
  if(lang!=='en'){
    // The award name is in the selected language in the visible H1 and all social/search metadata.
    const headline=title+' | '+institution;
    $('head title').text(headline);$('meta[property="og:title"]').attr('content',headline);
    const intake=e.intake||translateText(oldIntake,lang);
    const desc=lang==='zh'
      ? institution+'的'+title+'。了解参考学费、入学要求与申请流程。'+l[3]+'：'+intake+'。'
      : title+' في '+institution+'. تعرّف على الرسوم الدراسية وشروط القبول وخطوات التقديم. '+l[3]+': '+intake+'.';
    // The legacy translated editions omit the WebPage graph entirely.
    if(!$('script[type="application/ld+json"]').length){
      const graph={'@context':'https://schema.org','@type':'WebPage',url:origin+pathname,name:headline,description:desc,
        inLanguage:lang==='zh'?'zh-Hans':lang,image:origin+entry.src,
        breadcrumb:{'@type':'BreadcrumbList',itemListElement:[[l[24],home],[l[17],cataloguePath('/programmes/',lang)],[institution,uni],[title,pathname]].map(([name,url],index)=>({'@type':'ListItem',position:index+1,name,item:origin+url}))}};
      $('head').append('<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script>');
    }
    $('meta[name="description"],meta[property="og:description"]').attr('content',desc);
  }
  $('meta[property="og:image"]').remove();$('head').append(' <meta property="og:image" content="https://www.nextgenzcentre.space'+esc(entry.src)+'">');
}
module.exports={coursePage};
