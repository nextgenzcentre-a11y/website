// Competitor-led search-intent improvements, after all public page generators.
const fs=require('node:fs');
const path=require('node:path');
const cheerio=require('cheerio');
const root=path.resolve(__dirname,'../..');
const origin='https://www.nextgenzcentre.space';
const date='2026-12-07';
const camp='/guides/summer-winter-camps-malaysia.html';
const stays='/services/student-accommodation-malaysia/';
const finder='/programmes/find/';
const summer='/guides/english-summer-camp-malaysia.html';
const file=url=>path.join(root,url.replace(/^\//,'')+(url.endsWith('/')?'index.html':''));
const load=url=>cheerio.load(fs.readFileSync(file(url),'utf8'),{decodeEntities:false});
const save=(url,$)=>fs.writeFileSync(file(url),$.html());
function meta($,title,description){
 $('title').text(title);
 $('meta[name="description"]').attr('content',description);
 $('meta[property="og:title"]').attr('content',title);
 $('meta[property="og:description"]').attr('content',description);
}
function section(id,title,body){
 return '<section id="'+id+'" class="block" style="margin:24px 0;padding:20px;background:#F0E3D2;color:#0F1F38;border:1px solid #C5A059;border-radius:12px;line-height:1.6"><h2 style="color:#0F1F38">'+title+'</h2>'+body+'</section>';
}
function table(headers,rows){
 return '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr>'+headers.map(v=>'<th scope="col" style="padding:10px;border-bottom:1px solid #C5A059">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td style="padding:10px;border-bottom:1px solid #C5A059;vertical-align:top">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function insert($,id,selector,html,after=false){
 $('#'+id).remove();const el=$(selector).first();if(!el.length)throw Error('Missing SEO anchor: '+selector);if(after)el.after(html);else el.before(html);
}
function edit(url,fn){const $=load(url);fn($);if($('h1').length!==1||$('link[rel="canonical"]').attr('href')!==origin+url)throw Error('SEO H1/canonical validation: '+url);save(url,$);}
edit(camp,$=>{
 const title='Winter Camp Malaysia 2026–2027 | Dates, Ages & Fees';
 const desc='Compare English winter camps in Malaysia for children aged 6–16, including Kuala Lumpur day camps and residential programmes, published prices, dates and booking guidance.';
 meta($,title,desc);$('h1').text('Winter Camp Malaysia 2026–2027: Compare Dates, Ages and Fees');
 $('p.intro').first().text('Compare winter English day camps in Kuala Lumpur and residential camps near Kuala Lumpur airport. NextGenz Centre helps families assess suitable dates, age requirements and full quotations.');
 $('script[type="application/ld+json"]').each((_,el)=>{try{const d=JSON.parse($(el).text());if(d['@type']==='BlogPosting'){d.headline=$('h1').text();d.description=desc;d.dateModified=date;$(el).text(JSON.stringify(d));}}catch(e){}});
 const html=section('ng-winter-compare','Winter camp packages: dates, prices and activities',
 '<p>Published provider offers checked 7 December 2026. Prices are per student in MYR, not confirmed NextGenz package prices or live seat availability.</p>'+
 table(['Camp / location','Age and dates','Duration / price','Activities and inclusions'],[
 ['<a href="https://www.acelanguagecentre.edu.my/courses/winter-camp">ACE English Winter Camp · Mont Kiara, Kuala Lumpur</a>','7–16; 2 Dec 2026–3 Jan 2027 or 3 Jan–28 Feb 2027','1 week from RM900; 2 weeks RM1,600; 3 weeks RM2,300; 4 weeks RM3,000 (calculated minimum incl. RM200 registration)','4 or 5 hours per weekday, English skills and certificate; Saturday tours, meals, transport and accommodation optional'],
 ['<a href="https://camps.stratford-education.com/holiday-program/summer-winter-holiday-camp/">Stratford Junior Holiday Camp · Kuala Lumpur</a>','6–14; 28 Dec 2026–26 Feb 2027','1 week RM1,650; 2 weeks RM2,400; 3 weeks RM3,150; 4 weeks RM3,900; up to 8 weeks RM6,900','Weekday 9:30 am–3:30 pm, English communication, games, materials and certificate; excursions and airport transfers separate. Under-13s need a guardian on excursions.'],
 ['<a href="https://camps.epsomcollege.edu.my/winter-camp">Epsom Discovery Camp · Bandar Enstek</a>','9–14; 10–22 Jan or 22 Jan–3 Feb 2027','12 nights: RM10,000 residential or RM9,100 day camp; 24 nights: RM20,000 residential or RM18,200 day camp','Morning English, afternoon sport and excursions; residential meals and supervised boarding. Flights, visas and insurance separate. Booking deadlines: 26 Dec or 7 Jan respectively.']
 ])+'<h3>Which winter camp fits your budget?</h3><p>For a four-week weekday English course, the ACE minimum tuition plus registration is RM3,000 before extras; Stratford publishes RM3,900 for 20 learning days. For supervised boarding, compare the Epsom residential rates. These options differ in age, lesson hours, accommodation and inclusions.</p><p><a class="button" href="https://wa.me/601167701210?text=Please%20send%20winter%20camp%20options%20and%20fees%20for%20my%20child">Check dates and request a winter camp quotation</a> · <a href="'+stays+'">Arrange family accommodation</a> · <a href="'+summer+'">Summer camp Malaysia 2027</a></p>');
 insert($,'ng-winter-compare','article h1',html,true);

});
edit(summer,$=>{
 const title='Summer Camp Malaysia 2027 | English Camps, Dates & Fees';
 meta($,title,'Compare summer camps in Malaysia for ages 6–16, including Kuala Lumpur English day programmes and July–August residential camps. View published dates, fees and activities.');
 $('h1').text('Summer Camp Malaysia 2027: Compare Dates, Ages and Fees');
 $('p.intro').first().text('Choose a summer English day camp or a residential holiday programme in Kuala Lumpur. Compare published dates, age requirements, programme costs and activities before requesting a quotation.');
 const html=section('ng-summer-packages','Summer camp packages for June–August 2027',
 '<p>Provider information checked 7 December 2026. Prices are per student in MYR. Published rates are not a NextGenz invoice or a guarantee of places.</p>'+
 table(['Camp / location','Age and dates','Duration / price','Activities and inclusions'],[
 ['<a href="https://www.ucsiinternationalschool.edu.my/kl/summer-camp/">UCSI International School · Kuala Lumpur</a>','7–14; 18 Jul–1 Aug or 1–15 Aug 2027','15 days / 14 nights; RM7,800 early bird by 28 Feb 2027; RM8,300 normal','English leadership and innovation, cultural activities, adventure sessions; confirm full travel and accommodation terms'],
 ['<a href="https://camps.stratford-education.com/holiday-program/summer-winter-holiday-camp/">Stratford Junior Holiday Camp · Kuala Lumpur</a>','6–14; advertised summer start 28 Jun 2027','2027 summer price not confirmed; current holiday programme reference RM1,650 for 1 week to RM3,900 for 4 weeks','Weekday English, games and projects; paid excursions and transfers separate'],
 ['<a href="https://www.acelanguagecentre.edu.my/courses/summer-camp">ACE English Summer Camp · Kuala Lumpur</a>','Age and precise 2027 dates to confirm; typical season June–August','1–4 weeks; request the 2027 summer fee sheet','English immersion and activities; optional services priced separately']
 ])+'<h3>Compare day camp versus residential summer camp</h3><p>Day camps can suit families staying together in Kuala Lumpur, while a residential programme can suit children needing arranged overnight care. Compare total programme fees, accommodation, meals, insurance, transfers and supervision rather than tuition alone.</p><p><a class="button" href="https://wa.me/601167701210?text=Please%20send%20summer%20camp%202027%20dates%20and%20fees%20for%20my%20child">Check summer camp dates and request a quotation</a> · <a href="'+stays+'">Family accommodation</a> · <a href="'+camp+'">Winter camp Malaysia 2026–2027</a></p>');
 insert($,'ng-summer-packages','article h1',html,true);
 $('script[type="application/ld+json"]').each((_,el)=>{try{const d=JSON.parse($(el).text());if(['WebPage','BlogPosting'].includes(d['@type'])){d.name=title;if(d.headline)d.headline=title;d.description=$('meta[name="description"]').attr('content');d.dateModified=date;$(el).text(JSON.stringify(d));}}catch(e){}});
});
edit(stays,$=>{
 const title='Student Accommodation Malaysia | Apartments & Short Stays';
 meta($,title,'Find furnished student accommodation in Malaysia for arrivals, campus visits and short stays. Compare Kuala Lumpur and Bandar Sunway apartment locations, room types and booking costs.');
 $('h1').text('Student Accommodation in Malaysia');
 const html=section('ng-student-housing-compare','Find student accommodation by campus and budget',
 '<p>International students can choose campus residences, private rooms or furnished apartments. NextGenz currently assists with partner short-stay apartments; semester and annual leases must be confirmed individually. We are not a university residence operator.</p>'+
 table(['Housing option','Best for','Costs to check'],[
 ['University residence','Students seeking campus facilities','Monthly or semester rent, deposit and meals'],
 ['Private shared room','Students sharing rent near campus','Monthly rent, deposit, utilities and lease terms'],
 ['Furnished studio or apartment','New arrivals, family visits and temporary stays','Nightly or monthly quote, cleaning, applicable taxes and transport']
 ])+'<h3>Accommodation near Malaysian universities</h3><p>For Sunway University and Monash Malaysia, start with Bandar Sunway and check the exact campus route. For APU, compare Bukit Jalil and campus shuttle access. For Universiti Malaya, consider the Pantai and Petaling Jaya area; for UCSI, check Cheras. These are location-planning suggestions, not guaranteed available apartments.</p><p><a href="/services/stays/yolo-signature-suites.html">Yolo Signature Suites in Bandar Sunway</a> · <a href="/services/stays/agile-bukit-bintang.html">Agile Bukit Bintang</a> · <a href="/services/stays/regalia-residence.html">Regalia Residence</a></p><h3>How much does student accommodation cost?</h3><p>Compare the full monthly cost rather than a nightly headline rate. For an apartment quote, send your campus, check-in and check-out dates, number of guests and room preference. We will confirm the current rate and charges for that stay. For official campus guidance, see <a href="https://educationmalaysia.gov.my/living-in-malaysia/tips-on-everyday-life/accomodation-for-students">Education Malaysia’s accommodation guide</a>.</p><p><a href="https://wa.me/601167701210?text=I%20need%20student%20accommodation.%20My%20campus%2C%20dates%20and%20budget%20are%3A">Request accommodation prices</a> · <a href="'+finder+'">Find your university programme</a></p>');
 insert($,'ng-student-housing-compare','main > *',html);
});
edit(finder,$=>{
 meta($,'University Programme Finder Malaysia | Courses & Tuition Fees','Search 1,182 listed programmes across 25 Malaysian universities. Compare foundation, diploma, bachelor, master and PhD options, tuition references and admissions.');
 $('h1').text('University Programme Finder Malaysia');
 const html=section('ng-finder-browse','Browse Malaysian university courses by level and subject',
 '<p>Compare programmes by the actual qualification, university, tuition reference and entry route. Fees and intakes must be confirmed with the institution; the listed figures are not a final international fee schedule.</p><p><a href="/programmes/">All university courses in Malaysia</a> · <a href="/programmes/levels/foundation.html">Foundation</a> · <a href="/programmes/levels/diploma.html">Diploma</a> · <a href="/programmes/levels/bachelor.html">Bachelor degrees</a> · <a href="/programmes/levels/master.html">Master degrees</a> · <a href="/programmes/subjects/">Browse by subject</a></p><h3>Compare university programmes</h3><p><a href="/programmes/universities/um.html">Universiti Malaya (UM)</a> · <a href="/programmes/universities/upm.html">Universiti Putra Malaysia (UPM)</a> · <a href="/programmes/universities/utm.html">Universiti Teknologi Malaysia (UTM)</a> · <a href="/programmes/universities/uum.html">Universiti Utara Malaysia (UUM)</a></p><p>Before applying, verify the exact award and entry requirements with the university, check the <a href="https://www2.mqa.gov.my/mqr/english/eakrbyipts.cfm">Malaysian Qualifications Register</a> where applicable, and request the current fee schedule. <a href="'+stays+'">Explore accommodation options</a>.</p>');
 insert($,'ng-finder-browse','#ng-find-form',html,true);
 $('script[type="application/ld+json"]').each((_,el)=>{try{const d=JSON.parse($(el).text());if(d['@type']==='CollectionPage'){d.name='University Programme Finder Malaysia';$(el).text(JSON.stringify(d));}}catch(e){}});
});
// Validate internal links introduced by these three sections; preserve all existing app scripts.
for(const [url,id] of [[camp,'ng-winter-compare'],[summer,'ng-summer-packages'],[stays,'ng-student-housing-compare'],[finder,'ng-finder-browse']]){
 const $=load(url);if($('#'+id).length!==1)throw Error('Missing section '+id);
 $('#'+id+' a[href^="/"]').each((_,el)=>{const u=$(el).attr('href');if(!fs.existsSync(file(u)))throw Error('Missing SEO link '+u);});
}
const sitemap=path.join(root,'sitemap.xml');
let xml=fs.readFileSync(sitemap,'utf8');
for(const url of [camp,summer,stays,finder]){
 const loc='<loc>'+origin+url+'</loc>';
 if(!xml.includes(loc))throw Error('Missing sitemap canonical '+url);
 xml=xml.replace(/<url>[\s\S]*?<\/url>/g,s=>s.includes(loc)?s.replace(/<lastmod>[^<]*<\/lastmod>/g,'').replace(loc,loc+'<lastmod>'+date+'</lastmod>'):s);
}
fs.writeFileSync(sitemap,xml);
console.log('Competitor SEO: winter and summer camps, student housing, programme finder; canonical and internal-link checks passed.');
