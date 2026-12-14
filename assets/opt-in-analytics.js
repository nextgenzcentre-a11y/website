// Public-site only. Never load the Google tag until a visitor opts in.
(() => {
  'use strict';
  const id=document.currentScript?.dataset.nextgenzGa4;
  if(!/^G-[A-Z0-9]{6,15}$/.test(id||''))return;
  const current=new URL(location.href);
  if(current.origin!=='https://www.nextgenzcentre.space')return;
  const isPrivate=p=>/(?:^|\/)(?:admin|portal(?:-app)?|account|login|student(?:portal)?|agent(?:portal)?|register(?:as)?(?:agent|student)|checkout|dashboard|payments?|apply)(?:\/|\.|$)/i.test(p);
  if(isPrivate(current.pathname)||isPrivate(current.hash.slice(1).replace(/^\//,''))||current.searchParams.has('open'))return;
  // Suppress analytics completely if an unexpected parameter could hold private data.
  const allowedQuery=new Set(['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','fbclid','gclid','ttclid','msclkid','igsh','ref']);
  if([...current.searchParams.keys()].some(key=>!allowedQuery.has(key)))return;
  const key='ng-optional-analytics-v1';
  const consent=()=>{try{return localStorage.getItem(key)}catch{return null}};
  const save=value=>{try{localStorage.setItem(key,value);return localStorage.getItem(key)===value}catch{return false}};
  const locale=(document.documentElement.lang||'en').split('-')[0];
  const strings={
    en:['Optional analytics','Allow aggregate visit and link-click measurement on public pages. This is optional.','Allow analytics','No thanks','Analytics preferences','Privacy & cookies'],
    ar:['تحليلات اختيارية','يمكنك السماح بقياس زيارات الصفحات العامة والنقرات. هذا الخيار اختياري.','السماح بالتحليلات','لا، شكراً','تفضيلات التحليلات','الخصوصية وملفات تعريف الارتباط'],
    zh:['可选的网站分析','允许我们统计公共页面的访问量和链接点击。您可以拒绝。','允许网站分析','不用了','分析设置','隐私和 Cookie'],
    fr:['Analyse d’audience facultative','Autorisez la mesure des visites et des clics sur les pages publiques. Ce choix est facultatif.','Autoriser la mesure','Non merci','Préférences de mesure','Confidentialité et cookies'],
    ms:['Analitik pilihan','Benarkan pengukuran lawatan dan klik pada halaman awam. Ini tidak wajib.','Benarkan analitik','Tidak, terima kasih','Tetapan analitik','Privasi dan kuki'],
    ko:['선택적 방문 통계','공개 페이지 방문과 링크 클릭을 집계합니다. 허용하지 않아도 사이트를 이용할 수 있습니다.','통계 수집 허용','거절','방문 통계 설정','개인정보 및 쿠키'],
    ja:['任意のアクセス解析','公開ページへの訪問とリンクのクリックを集計します。同意しなくてもサイトを利用できます。','解析を許可','許可しない','アクセス解析の設定','プライバシーとCookie'],
    kk:['Міндетті емес талдау','Жария беттерге кіру мен сілтеме басуларын есептеуге рұқсат ете аласыз. Бұл міндетті емес.','Талдауға рұқсат беру','Жоқ, рақмет','Талдау баптаулары','Құпиялық және cookie файлдары']
  };
  const [heading,copy,yes,no,settings,privacy]=strings[locale]||strings.en;
  const channels=new Set(['facebook','instagram','tiktok','threads','linkedin','youtube','google','naver','baidu','newsletter','whatsapp','bing']);
  const media=new Set(['organic','social','organic_social','email','referral','video','cpc','paid_social']);
  const ok=(p,values)=>{const val=(current.searchParams.get(p)||'').toLowerCase();return values.has(val)?val:null};
  const clean=new URL(current.origin+current.pathname);
  const source=ok('utm_source',channels), medium=ok('utm_medium',media);
  if(source)clean.searchParams.set('utm_source',source);
  if(medium)clean.searchParams.set('utm_medium',medium);
  let referrer='';
  try{
    const ref=new URL(document.referrer);
    if(/^https?:$/.test(ref.protocol)&&(/(?:^|\.)(?:google\.[a-z.]+|facebook\.com|instagram\.com|tiktok\.com|threads\.(?:net|com)|linkedin\.com|youtube\.com|naver\.com|baidu\.com|bing\.com)$/.test(ref.hostname)||ref.origin===current.origin))referrer=ref.origin+'/';
  }catch{}
  let running=false;
  const context={page_location:clean.href,page_referrer:referrer,page_title:current.pathname,language:locale};
  function start(){
    if(running||window.gtag||consent()!=='yes')return;
    running=true;
    window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    const push=function(){window.dataLayer.push(arguments)};
    window.gtag=push;
    push('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
    push('consent','update',{analytics_storage:'granted'});
    push('js',new Date());
    push('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,...context});
    const tag=document.createElement('script');tag.async=true;tag.referrerPolicy='origin';
    tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
    document.head.append(tag);
    push('event','page_view',context);
    document.addEventListener('click',e=>{
      if(consent()!=='yes'||isPrivate(location.hash.slice(1).replace(/^\//,''))||new URLSearchParams(location.search).has('open'))return;
      const a=e.target.closest?.('a[href]');if(!a)return;
      let u;try{u=new URL(a.href,current.origin)}catch{return}
      let name='';
      if(u.protocol==='https:'&&['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname))name='whatsapp_click';
      else if(u.origin===current.origin&&(a.dataset.ngAction==='apply'||/^\/(?:registerasstudent|registerstudent)(?:\.html|\/|$)/i.test(u.pathname)||/^#\/?(?:registerasstudent|registerstudent)(?:\/|$)/i.test(u.hash)))name='apply_now_click';
      if(name)push('event',name,context);
    },true);
  }
  function stop(){
    window['ga-disable-'+id]=true;
    for(const item of document.cookie.split(';')){
      const name=item.trim().split('=')[0];
      if(!/^_ga(?:_[A-Za-z\d]+)?$/.test(name))continue;
      document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie=name+'=; Max-Age=0; path=/; domain=nextgenzcentre.space; SameSite=Lax';
    }
  }
  const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
  let invoker=null;
  const panel=el('section');panel.id='ng-analytics-preferences';panel.className='ng-analytics-card';panel.setAttribute('aria-label',heading);
  panel.hidden=consent()==='yes'||consent()==='no';
  const link=el('a',privacy);link.href='/privacy-policy.html#ng-analytics-policy';
  const buttons=el('div');buttons.className='ng-analytics-actions';
  const allow=el('button',yes), decline=el('button',no);
  allow.type=decline.type='button';
  buttons.append(decline,allow);panel.append(el('h2',heading),el('p',copy),link,buttons);
  const show=open=>{panel.hidden=!open;if(invoker)invoker.setAttribute('aria-expanded',String(open));};
  document.addEventListener('click',e=>{
    const control=e.target.closest?.('[data-ng-analytics-control]');
    if(!control)return;
    e.preventDefault();
    invoker=control;
    control.setAttribute('aria-label',settings);
    show(panel.hidden);
    if(!panel.hidden)decline.focus();
  });
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);invoker?.focus()}});
  allow.addEventListener('click',()=>{if(save('yes')){if(running)location.reload();else start();}show(false);invoker?.focus()});
  decline.addEventListener('click',()=>{save('no');if(running)stop();show(false);invoker?.focus()});
  window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!=='yes'&&running)stop()});
  document.body.append(panel);
  document.documentElement.setAttribute('data-ng-analytics-ready','');
  const localizeControls=()=>document.querySelectorAll('[data-ng-analytics-control]').forEach(control=>{if(control.textContent!==settings)control.textContent=settings;});
  localizeControls();
  if(document.querySelector('#root')){
    const observer=new MutationObserver(localizeControls);
    observer.observe(document.querySelector('#root'),{childList:true,subtree:true});
  }
  if(consent()==='yes')start();
})();
