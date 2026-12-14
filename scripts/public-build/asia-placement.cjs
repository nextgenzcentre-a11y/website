'use strict';
const fs=require('node:fs'),path=require('node:path');
const {load}=require('cheerio');
const {editions,asianEditions,homePath}=require('./edition-config.cjs');
const root=path.resolve(__dirname,'../..'),origin='https://www.nextgenzcentre.space';
const placement='free-university-placement-malaysia.html';
const route=code=>code==='en'?'/services/'+placement:'/'+code+'/'+placement;
const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy={
  ko:{
    title:'말레이시아 대학 지원 무료 상담',
    description:'NextGenz Centre와 함께 말레이시아 대학과 전공을 비교하고, 지원 요건과 준비 서류를 확인하세요.',
    intro:'어떤 전공이 맞을지 모르겠거나 지원 서류를 준비 중이신가요? 희망 전공, 학력, 입학 시기를 알려 주시면 비교할 만한 과정을 함께 찾아드립니다.',
    consult:'WhatsApp으로 상담하기', browse:'말레이시아 대학 과정 검색 (영어)', home:'한국어 홈페이지',
    stepsTitle:'지원은 이렇게 준비하세요',
    steps:[
      ['공부할 분야와 입학 시기 정하기','희망 학위와 전공, 입학 시기, 예산을 알려 주세요. 대학의 공식 입학 요건을 바탕으로 선택지를 비교할 수 있도록 도와드립니다.'],
      ['필요 서류 확인하기','여권, 성적표, 졸업증명서, 영어 성적 등 필요한 서류는 대학과 과정에 따라 다릅니다. 제출하기 전에 해당 대학의 최신 안내를 확인하세요.'],
      ['비용과 다음 단계 확인하기','NextGenz의 대학 지원 상담은 무료입니다. 등록금, 비자 수수료, 기타 기관 비용은 별도입니다. 입학 여부는 대학이 결정합니다.']
    ],detail:'등록 포털과 일부 상세 안내는 영어로 제공됩니다.',portal:'학생 등록 포털 (영어)'
  },
  ja:{
    title:'マレーシアの大学出願・無料相談',
    description:'NextGenz Centreでマレーシアの大学や専攻を比較し、出願条件や必要書類を確認できます。',
    intro:'どの専攻が自分に合うか迷っている方も、出願書類を準備中の方も、まずはご相談ください。ご希望の専攻、学歴、入学時期を伺い、比較する候補を一緒に絞り込みます。',
    consult:'WhatsAppで相談する',browse:'マレーシアの大学・コースを検索（英語）',home:'日本語ホーム',
    stepsTitle:'出願準備の流れ',
    steps:[
      ['専攻と入学時期を決める','希望する学位や専攻、入学時期、予算をお知らせください。各大学が公表している出願条件をもとに候補を比較できるようサポートします。'],
      ['必要書類を確認する','パスポート、成績証明書、卒業証明書、英語力を示す書類など、必要書類は大学やコースによって異なります。提出前に大学の最新の案内をご確認ください。'],
      ['費用と次の手続きを確認する','NextGenzの大学出願相談は無料です。授業料、ビザ申請料、その他の機関に支払う費用は別途かかります。合否は大学が決定します。']
    ],detail:'登録ポータルと一部の詳しい案内は英語で提供しています。',portal:'学生登録ポータル（英語）'
  },
  kk:{
    title:'Малайзия университетіне түсу бойынша тегін кеңес',
    description:'NextGenz Centre арқылы Малайзиядағы университеттер мен оқу бағдарламаларын салыстырып, қабылдау талаптары мен қажетті құжаттарды анықтаңыз.',
    intro:'Мамандық таңдап жүрсіз бе немесе өтінішке құжат жинап жатырсыз ба? Қалаған мамандығыңызды, біліміңізді және оқу басталатын уақытты айтыңыз. Оқу бағдарламаларын салыстырып, лайықты нұсқаларды іріктеуге көмектесеміз.',
    consult:'WhatsApp арқылы кеңес алу',browse:'Малайзиядағы оқу бағдарламаларын іздеу (ағылшынша)',home:'Қазақша басты бет',
    stepsTitle:'Өтініш беруге қалай дайындалуға болады?',
    steps:[
      ['Мамандық пен оқуға түсу мерзімін таңдаңыз','Қалаған оқу деңгейін, мамандығыңызды, оқуды бастау уақытын және бюджетіңізді айтыңыз. Университеттер жариялаған қабылдау талаптары бойынша нұсқаларды салыстыруға көмектесеміз.'],
      ['Қажетті құжаттарды нақтылаңыз','Паспорт, транскрипт, диплом және ағылшын тілін меңгергеніңізді растайтын құжат сияқты талаптар университет пен бағдарламаға байланысты. Құжат тапсырмас бұрын университеттің соңғы нұсқаулығын қараңыз.'],
      ['Шығындар мен келесі қадамды анықтаңыз','Университетке түсуге қатысты NextGenz кеңесі тегін. Оқу ақысы, виза алымы және басқа ұйымдардың төлемдері бөлек төленеді. Қабылдау туралы шешімді университет қабылдайды.']
    ],detail:'Тіркелу порталы мен кейбір толық нұсқаулықтар ағылшын тілінде берілген.',portal:'Студенттерді тіркеу порталы (ағылшынша)'
  }
};
function writeAsianPlacements(){
  const entries=Object.keys(editions).filter(code=>asianEditions.includes(code) || fs.existsSync(path.join(root,route(code))));
  const alt=entries.map(code=>`<link rel="alternate" hreflang="${editions[code].tag}" href="${origin+route(code)}">`).join('')+
    `<link rel="alternate" hreflang="x-default" href="${origin+route('en')}">`;
  for(const code of entries){
    const file=path.join(root,route(code));
    if(!asianEditions.includes(code)){
      const $=load(fs.readFileSync(file,'utf8'));
      $('head link[rel="alternate"][hreflang]').remove();
      $('head').append(alt);
      fs.writeFileSync(file,$.html());
      continue;
    }
    const v=copy[code], hero='/assets/painted-signboard/art/nextgenz-advisory.webp';
    const steps=v.steps.map(([title,desc])=>`<article class="ng-asia-step"><h3>${e(title)}</h3><p>${e(desc)}</p></article>`).join('');
    const html=`<!doctype html><html lang="${code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(v.title)} | NextGenz Centre</title><meta name="description" content="${e(v.description)}"><meta property="og:title" content="${e(v.title)} | NextGenz Centre"><meta property="og:description" content="${e(v.description)}"><meta property="og:image" content="${origin+hero}"><meta property="og:url" content="${origin+route(code)}"><meta property="og:type" content="website"><meta name="theme-color" content="#0f1f38"><link rel="canonical" href="${origin+route(code)}">${alt}<link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/assets/asia-placement.css?v=1"></head><body><header></header><main id="main" class="ng-asia-landing"><section class="ng-asia-intro"><div><p class="ng-asia-kicker">NEXTGENZ CENTRE</p><h1>${e(v.title)}</h1><p>${e(v.intro)}</p><div class="ng-asia-actions"><a class="nz-action" href="https://wa.me/601167701210" target="_blank" rel="noopener noreferrer">${e(v.consult)}</a><a class="nz-action nz-secondary" href="/programmes/find/" hreflang="en">${e(v.browse)}</a></div></div><img src="${hero}" width="620" height="420" alt="" decoding="async" fetchpriority="high"></section><section aria-labelledby="steps"><h2 id="steps">${e(v.stepsTitle)}</h2><div class="ng-asia-steps">${steps}</div></section><div class="ng-asia-actions"><a class="nz-action" href="/registerasstudent" hreflang="en">${e(v.portal)}</a><a class="nz-action nz-secondary" href="${homePath(code)}" lang="${code}">${e(v.home)}</a></div><p class="ng-asia-note">${e(v.detail)}</p></main><footer></footer></body></html>`;
    fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
  }
}
module.exports={writeAsianPlacements};
