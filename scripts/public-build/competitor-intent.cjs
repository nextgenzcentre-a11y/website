// Competitor-led search-intent improvements, after all public page generators.
const fs=require('node:fs');
const path=require('node:path');
const cheerio=require('cheerio');
const root=path.resolve(__dirname,'../..');
const origin='https://www.nextgenzcentre.space';
const date='2026-12-07';
const summerUpdated='2026-12-09';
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
// The winter route only presents NextGenz package options; do not inject third-party offers.
// The summer route is an enquiry page. Never inject third-party camp offers.
edit(stays,$=>{
 const title='Student Accommodation Malaysia | Apartments & Short Stays';
 meta($,title,'Find furnished student accommodation in Malaysia for arrivals, campus visits and short stays. Compare Kuala Lumpur and Bandar Sunway apartment locations, room types and booking costs.');
 const html='<section class="section collection-planner" id="ng-student-housing-compare"><div class="wrap"><p class="section-kicker">Campus visits and student arrivals</p><h2>Find accommodation by campus and budget</h2><p class="section-lead">NextGenz helps with furnished short stays. Check semester or annual leases with the relevant provider.</p><div class="collection-planner-grid">'+
 '<article><h3>Visiting a campus?</h3><p>Start with Bandar Sunway for Sunway University or Monash University Malaysia, or browse central Kuala Lumpur for campus visits in the city. Confirm the route to the exact campus before booking.</p><a href="/services/stays/yolo-signature-suites.html">Compare Bandar Sunway stays</a></article>'+
 '<article><h3>Staying for a few weeks?</h3><p>Look beyond the nightly rate. Compare the full cost including cleaning, taxes and transport, as well as sleeping arrangements and guest limits.</p><a href="https://wa.me/601167701210?text=I%20need%20student%20accommodation.%20My%20campus%2C%20dates%20and%20budget%20are%3A">Request an itemised quote</a></article>'+
 '</div><details><summary>Compare campus residences, shared rooms and furnished apartments</summary>'+
 table(['Housing option','Best for','Costs to check'],[
 ['University residence','Students seeking campus facilities','Monthly or semester rent, deposit and meals'],
 ['Private shared room','Students seeking a shared neighbourhood stay','Monthly rent, deposit and utilities'],
 ['Furnished apartment','New arrivals, family visits and temporary stays','Full quote, cleaning, applicable taxes and transport']
 ])+'<p>For campus guidance, see <a href="https://educationmalaysia.gov.my/living-in-malaysia/tips-on-everyday-life/accomodation-for-students">Education Malaysia’s accommodation guide</a>.</p></details></div></section>';
 insert($,'ng-student-housing-compare','#apartments',html,true);
});
edit(finder,$=>{
 meta($,'University Programme Finder Malaysia | Courses & Tuition Fees','Search 1,182 listed programmes across 25 Malaysian universities. Compare foundation, diploma, bachelor, master and PhD options, tuition references and admissions.');
 $('h1').text('University Programme Finder Malaysia');
 const html=section('ng-finder-browse','Browse Malaysian university courses by level and subject',
 '<p>Compare programmes by the actual qualification, university, tuition reference and entry route. Fees and intakes must be confirmed with the institution; the listed figures are not a final international fee schedule.</p><p><a href="/programmes/">All university courses in Malaysia</a> · <a href="/programmes/levels/foundation.html">Foundation</a> · <a href="/programmes/levels/diploma.html">Diploma</a> · <a href="/programmes/levels/bachelor.html">Bachelor degrees</a> · <a href="/programmes/levels/master.html">Master degrees</a> · <a href="/programmes/subjects/">Browse by subject</a></p><h3>Compare university programmes</h3><p><a href="/programmes/universities/um.html">Universiti Malaya (UM)</a> · <a href="/programmes/universities/upm.html">Universiti Putra Malaysia (UPM)</a> · <a href="/programmes/universities/utm.html">Universiti Teknologi Malaysia (UTM)</a> · <a href="/programmes/universities/uum.html">Universiti Utara Malaysia (UUM)</a></p><p>Before applying, verify the exact award and entry requirements with the university, check the <a href="https://www2.mqa.gov.my/mqr/english/eakrbyipts.cfm">Malaysian Qualifications Register</a> where applicable, and request the current fee schedule. <a href="'+stays+'">Explore accommodation options</a>.</p>');
 insert($,'ng-finder-browse','#ng-find-form',html,true);
 $('script[type="application/ld+json"]').each((_,el)=>{try{const d=JSON.parse($(el).text());if(d['@type']==='CollectionPage'){d.name='University Programme Finder Malaysia';$(el).text(JSON.stringify(d));}}catch(e){}});
});
// The controlled summer page must never promote an unapproved provider.
{
 const $=load(summer);const main=$('main.ng-summer-camp');
 if(main.length!==1||$('h1').length!==1||$('link[rel="canonical"]').attr('href')!==origin+summer)throw Error('Unexpected summer enquiry page');
 main.find('a[href]').each((_,el)=>{const href=$(el).attr('href');const link=new URL(href,origin+summer);if(link.origin!==origin&&(link.origin!=='https://wa.me'||link.pathname!=='/601167701210'))throw Error('Unapproved summer camp link '+href);});
}
// Validate preserved public section anchors and internal links.
for(const [url,id] of [[camp,'ng-winter-compare'],[summer,'ng-summer-packages'],[stays,'ng-student-housing-compare'],[finder,'ng-finder-browse']]){
 const $=load(url);if($('#'+id).length!==1)throw Error('Missing section '+id);
 $('#'+id+' a[href^="/"]').each((_,el)=>{const u=$(el).attr('href');if(!fs.existsSync(file(u)))throw Error('Missing SEO link '+u);});
}
const sitemap=path.join(root,'sitemap.xml');
let xml=fs.readFileSync(sitemap,'utf8');
for(const url of [camp,summer,stays,finder]){
 const loc='<loc>'+origin+url+'</loc>';
 if(!xml.includes(loc))throw Error('Missing sitemap canonical '+url);
 xml=xml.replace(/<url>[\s\S]*?<\/url>/g,s=>s.includes(loc)?s.replace(/<lastmod>[^<]*<\/lastmod>/g,'').replace(loc,loc+'<lastmod>'+(url===summer?summerUpdated:date)+'</lastmod>'):s);
}
fs.writeFileSync(sitemap,xml);
console.log('Competitor SEO: winter and summer camps, student housing, programme finder; canonical and internal-link checks passed.');
