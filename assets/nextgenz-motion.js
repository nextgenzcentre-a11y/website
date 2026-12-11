// Animate once as public content enters the viewport. Everything is readable before JS runs.
(() => {
  if (document.documentElement.hasAttribute('data-ng-painted') || !('IntersectionObserver' in window)) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = '.ng-home-preview, .ng-market .ng-service-card, main .tile, main .catalog-wide > h2, main .article h2, main .section > .wrap > h2';
  let observer, changes;
  function configure() {
    observer?.disconnect();
    changes?.disconnect();
    if (preference.matches) return;
    const seen = new WeakSet();
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add('ng-enter-view');
      }
    }, {threshold: 0});
    function register(node) {
      if (seen.has(node)) return;
      seen.add(node);
      if (node.getBoundingClientRect().top >= innerHeight) observer.observe(node);
    }
    function scan(node) {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches(targets)) register(node);
      node.querySelectorAll(targets).forEach(register);
    }
    scan(document.body);
    const root = document.getElementById('root');
    if (root) {
      changes = new MutationObserver(records => {
        for (const record of records) record.addedNodes.forEach(scan);
      });
      changes.observe(root, {childList:true, subtree:true});
    }
  }
  configure();
  preference.addEventListener('change', configure);
})();


/* University location map — restricted to university directory pages. */
(() => {
  const match = location.pathname.match(/^\/programmes\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?universities\/([a-z0-9-]+)\.html$/i);
  if (!match || document.getElementById('ng-campus-map')) return;
  // Approximate main-campus locations; not faculty-specific navigation pins.
  const universities = [
    ['um','UM','Universiti Malaya',3.120,101.653],['usm','USM','Universiti Sains Malaysia (Penang)',5.357,100.301],
    ['ukm','UKM','Universiti Kebangsaan Malaysia (Bangi)',2.921,101.775],['upm','UPM','Universiti Putra Malaysia (Serdang)',2.993152,101.715872],
    ['utm','UTM','Universiti Teknologi Malaysia (Skudai)',1.559,103.638],['uum','UUM','Universiti Utara Malaysia (Sintok)',6.463,100.504],
    ['iium','IIUM','International Islamic University Malaysia (Gombak)',3.253,101.737],['upsi','UPSI','Universiti Pendidikan Sultan Idris (Tanjong Malim)',3.685,101.525],
    ['usim','USIM','Universiti Sains Islam Malaysia (Nilai)',2.844,101.780],['utem','UTeM','Universiti Teknikal Malaysia Melaka (Durian Tunggal)',2.313,102.320],
    ['umpsa','UMPSA','Universiti Malaysia Pahang Al-Sultan Abdullah (Pekan)',3.545,103.429],['apu','APU','Asia Pacific University',3.056069,101.700466],
    ['mediu','MEDIU','Al-Madinah International University (Desa Petaling)',3.083,101.702],['iukl','IUKL','Infrastructure University Kuala Lumpur (Kajang)',2.974,101.727],
    ['imu','IMU','IMU University (Bukit Jalil)',3.05979,101.68716],['luc','LUC','Lincoln University College (Kelana Jaya)',3.105,101.596],
    ['mahsa','MAHSA','MAHSA University (Bandar Saujana Putra)',2.960,101.582],['msu','MSU','Management & Science University (Shah Alam)',3.079,101.551],
    ['mmu','MMU','Multimedia University (Cyberjaya)',2.9285,101.642],['nilai','Nilai','Nilai University',2.815,101.758],
    ['oum','OUM','Open University Malaysia (Kelana Jaya)',3.105,101.595],['unikl','UniKL','Universiti Kuala Lumpur (City Campus)',3.160,101.701],
    ['uniten','UNITEN','Universiti Tenaga Nasional (Putrajaya Campus)',2.968,101.732],['unirazak','UniRazak','Universiti Tun Abdul Razak (Kuala Lumpur)',3.153,101.711],
    ['ucsi','UCSI','UCSI University (Kuala Lumpur)',3.079548,101.733216]
  ];
  // Only the seven published NaiBnb catalogue projects, not planned developments.
  // Coordinates are property/complex centres, not individual apartments.
  const stays = [
    ['agile-bukit-bintang','Agile Bukit Bintang',3.14658,101.71996],
    ['axon-bukit-bintang','Axon Bukit Bintang',3.14556,101.71377],
    ['quill-residence','Quill Residences',3.15975,101.6992],
    ['the-colony-by-infinitum','The Colony by Infinitum',3.161,101.700],
    ['regalia-residence','Regalia Residence',3.16439,101.69282],
    ['yolo-signature-suites','Yolo Signature Suites',3.08064,101.61251],
    ['antara-genting','Antara Genting',3.41834,101.78845]
  ];
  const current = universities.find(u=>u[0]===match[1].toLowerCase());
  const hero = document.querySelector('main > .hero, main > section');
  if (!current || !hero) return;
  const lang = document.documentElement.lang.split('-')[0];
  const translations = {
    en:['Campus & accommodation map','University','Nearby universities','Accommodation catalogue','Check dates & availability','Open university page','Approximate campus locations. Accommodation pins show catalogue listings, not confirmed vacancies.','Open map in Google Maps','No catalogue accommodation within 25 km.','Map unavailable.'],
    ar:['خريطة الجامعة والسكن','الجامعة','الجامعات القريبة','دليل السكن','التحقق من التواريخ والتوفر','صفحة الجامعة','مواقع الجامعات تقريبية. علامات السكن تشير إلى الدليل وليست تأكيداً للتوفر.','فتح الخريطة في خرائط Google','لا يوجد سكن في الدليل ضمن 25 كم.','الخريطة غير متاحة.'],
    zh:['校园与住宿地图','当前大学','附近大学','住宿目录','查询日期与空房','查看大学','校园位置为近似位置。住宿标记为目录房源，不代表实时有空房。','在 Google 地图中打开','25 公里内暂无目录住宿。','地图暂不可用。'],
    fr:['Carte du campus et des logements','Université','Universités voisines','Catalogue de logements','Vérifier les dates et disponibilités','Voir l’université','Emplacements approximatifs. Les logements du catalogue ne sont pas des disponibilités confirmées.','Ouvrir dans Google Maps','Aucun logement du catalogue dans un rayon de 25 km.','Carte indisponible.']
  };
  const t = translations[lang] || translations.en;
  const wrap = document.createElement('section');
  wrap.id='ng-campus-map';
  wrap.style.cssText='max-width:1200px;margin:24px auto;padding:0 16px;box-sizing:border-box';
  const frame=document.createElement('div');
  frame.style.cssText='position:relative;border:1px solid #c5a059;border-radius:18px;overflow:hidden;background:#eee3d5;isolation:isolate';
  const mapEl=document.createElement('div');
  mapEl.id='ng-campus-map-canvas'; mapEl.setAttribute('aria-label',t[0]);
  mapEl.style.cssText='height:clamp(330px,43vw,510px);width:100%;background:#eee3d5;direction:ltr;z-index:0';
  const fallback=document.createElement('a');
  fallback.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(current[2]+' Malaysia');
  fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent=t[7];
  fallback.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#0f1f38;font-weight:700;text-decoration:underline;text-align:center';
  mapEl.append(fallback);frame.append(mapEl);
  const style=document.createElement('style');
  style.textContent='#ng-campus-map .ng-map-pin{background:#f2e8dc;border:2px solid #c5a059;border-radius:50%;box-shadow:0 2px 8px #0f1f3850;display:grid;place-items:center;overflow:hidden;color:#0f1f38}#ng-campus-map .ng-map-pin.current{border:3px solid #0f1f38}#ng-campus-map .ng-map-pin img{width:80%;height:80%;object-fit:contain}#ng-campus-map .ng-map-pin svg{width:19px;height:19px}#ng-campus-map .leaflet-tooltip.ng-map-label{background:#f2e8dc;border:1px solid #c5a059;color:#0f1f38;font-size:11px;font-weight:700;box-shadow:0 1px 4px #0f1f3820;padding:3px 6px}#ng-campus-map .leaflet-popup-content-wrapper,#ng-campus-map .leaflet-popup-tip{background:#f2e8dc;color:#0f1f38}#ng-campus-map .leaflet-popup-content a{color:#0f1f38;text-decoration:underline}#ng-campus-map .leaflet-control-attribution{font-size:9px}';
  document.head.append(style);
  const legend=document.createElement('div');
  legend.style.cssText='position:relative;display:flex;flex-wrap:wrap;gap:7px 18px;align-items:center;padding:9px 14px;color:#0f1f38;background:#f2e8dc;font:600 11px/1.5 Arial,sans-serif;border-top:1px solid #c5a059';
  for(const [icon,label] of [['●',t[1]],['▣',t[3]]]){
    const span=document.createElement('span');span.textContent=icon+' '+label;legend.append(span);
  }
  const nearbyToggle=document.createElement('label');
  nearbyToggle.style.cssText='display:inline-flex;align-items:center;gap:6px;cursor:pointer';
  const nearbyCheckbox=document.createElement('input');nearbyCheckbox.type='checkbox';nearbyCheckbox.checked=false;nearbyCheckbox.style.accentColor='#0f1f38';
  nearbyToggle.append(nearbyCheckbox,document.createTextNode(t[2]));legend.append(nearbyToggle);
  const note=document.createElement('span');note.style.cssText='font-weight:400;flex-basis:100%';note.textContent=t[6];legend.append(note);frame.append(legend);wrap.append(frame);hero.after(wrap);
  const distance=(a,b)=>{const rad=Math.PI/180,dlat=(b[0]-a[0])*rad,dlon=(b[1]-a[1])*rad,h=Math.sin(dlat/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.sqrt(h));};
  const origin=current.slice(3);
  const nearby=universities.filter(u=>distance(origin,u.slice(3))<=25);
  const localStays=stays.filter(s=>distance(origin,s.slice(2))<=25);
  if(!localStays.length) note.textContent+=' '+t[8];
  function load() {
    const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';css.crossOrigin='anonymous';document.head.append(css);
    const js=document.createElement('script');js.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';js.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';js.crossOrigin='anonymous';
    js.onerror=()=>{note.textContent=t[9]+' '+t[6];};
    js.onload=()=>{
      if(!window.L)return;
      const L=window.L;fallback.remove();
      const map=L.map(mapEl,{scrollWheelZoom:true,maxZoom:19}).setView(origin,13);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
      const nearbyLayer=L.layerGroup();
      nearbyCheckbox.addEventListener('change',()=>{if(nearbyCheckbox.checked)nearbyLayer.addTo(map);else map.removeLayer(nearbyLayer);});
      if(nearbyCheckbox.checked)nearbyLayer.addTo(map);
      const popup=(name,desc,links)=>{const box=document.createElement('div');const title=document.createElement('strong');title.textContent=name;box.append(title);const p=document.createElement('p');p.textContent=desc;box.append(p);for(const [href,label] of links){const a=document.createElement('a');a.href=href;a.textContent=label;a.style.display='block';box.append(a);}return box;};
      const langPrefix=location.pathname.split('/')[2]==='universities'?'':location.pathname.split('/')[2]+'/';
      for(const u of nearby){
        const active=u[0]===current[0],size=active?44:32;
        const icon=L.divIcon({className:'ng-map-pin'+(active?' current':''),html:'<img src="/assets/institution-marks/'+u[1]+'.webp" alt="'+u[1]+'">',iconSize:[size,size],iconAnchor:[size/2,size/2]});
        const marker=L.marker(u.slice(3),{icon,title:u[2],zIndexOffset:active?1000:100}).addTo(active?map:nearbyLayer);
        marker.bindPopup(popup(u[2],active?t[1]:t[2],[['/programmes/'+langPrefix+'universities/'+u[0]+'.html',t[5]],['https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(u[2]+' Malaysia'),t[7]]]));
        marker.bindTooltip(u[1],{permanent:active,direction:'bottom',offset:[0,size/2],className:'ng-map-label'});
      }
      for(const s of localStays){
        const icon=L.divIcon({className:'ng-map-pin',html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 21V3h12v18M16 9h4v12M2 21h20M8 7h4M8 11h4M8 15h4M8 21v-2h4v2"/></svg>',iconSize:[30,30],iconAnchor:[15,15]});
        const marker=L.marker(s.slice(2),{icon,title:s[1]}).addTo(map);
        marker.bindTooltip(s[1],{direction:'bottom',offset:[0,15],className:'ng-map-label'});
        marker.bindPopup(popup(s[1],t[6],[['/services/stays/'+s[0]+'.html',t[3]],['https://stay.naibnb.com/book/nextgenz-centr-bh3jec',t[4]]]));
      }
      // Keep the selected campus centered; surrounding pins are opt-in and never change the initial zoom.
      if('ResizeObserver' in window)new ResizeObserver(()=>map.invalidateSize()).observe(mapEl);
    };
    document.head.append(js);
  }
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();load();}},{rootMargin:'240px'});observer.observe(wrap);}else load();
})();
