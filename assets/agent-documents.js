/* Client-side, private-to-this-browser PDF generation. No data is sent to a document vendor. */
(() => {
  'use strict';
  const BRAND = 'NEXTGENZ CENTRE', REG = 'SSM Reg: 202603180524 (003868479-T)';
  const NAVY='#0F1F38', GOLD='#C5A059', WHITE='#FFFFFF', INK='#26354C', CREAM='#F7EBD9';
  const PW=595.28, PH=841.89, SCALE=2.4, M=45, WIDTH=PW-2*M;
  const enc=new TextEncoder();
  const bounded = (input, max=120) => {
    const s=String(input??'').normalize('NFC').trim().replace(/\s+/g,' ');
    if(/[\u0000-\u001f\u007f]/.test(s)||s.length>max) throw new Error('Please check the field length.');
    return s;
  };
  function validate(data) {
    const kind=data.kind;
    if(kind!=='individual'&&kind!=='organisation') throw new Error('Select the applicant type.');
    const name=bounded(data.name), organisation=bounded(data.organisation), country=bounded(data.country,80);
    const email=bounded(data.email,160).toLowerCase(), phone=bounded(data.phone,40);
    if(name.length<2||country.length<2||kind==='organisation'&&organisation.length<2) throw new Error('Enter your full name, country and organisation (if applicable).');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
    if(!/^\+?[\d ()-]{7,40}$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>16) throw new Error('Enter a valid phone number including country code.');
    return {kind,name,organisation:kind==='organisation'?organisation:'',country,email,phone};
  }
  const logo=()=>new Promise(resolve=>{
    const x=new Image();x.onload=()=>resolve(x);x.onerror=()=>resolve(null);
    x.src='/assets/brand/nextgenz-official-crest-fallback.png';
  });
  function createPage(title, subtitle, img, badge, page, total) {
    const canvas=document.createElement('canvas');canvas.width=Math.round(PW*SCALE);canvas.height=Math.round(PH*SCALE);
    const c=canvas.getContext('2d');c.scale(canvas.width/PW,canvas.height/PH);
    c.fillStyle=WHITE;c.fillRect(0,0,PW,PH); c.fillStyle=NAVY;c.fillRect(0,0,PW,124);
    c.fillStyle=GOLD;c.fillRect(0,124,PW,4);
    if(img) { const ratio=img.width/img.height;const height=44;c.drawImage(img,M,20,height*ratio,height); }
    c.fillStyle=WHITE;c.font='bold 13px Arial, sans-serif';c.textAlign='left';c.fillText(BRAND,M+(img?58:0),38);
    c.font='10px Arial, sans-serif';c.fillStyle='#D9E0EA';c.fillText(REG,M+(img?58:0),53);
    c.font='bold 21px Arial, sans-serif';c.fillStyle=WHITE;c.fillText(title,M,86,WIDTH);
    c.font='11px Arial, sans-serif';c.fillStyle='#D9E0EA';c.fillText(subtitle,M,108,WIDTH);
    c.fillStyle=CREAM;c.fillRect(M,146,WIDTH,26);c.fillStyle=NAVY;c.font='bold 11px Arial,sans-serif';c.fillText(badge,M+10,163,WIDTH-20);
    c.fillStyle=GOLD;c.fillRect(M,PH-48,WIDTH,1);c.font='10px Arial, sans-serif';c.fillStyle=INK;c.fillText('www.nextgenzcentre.space  |  +60 11-6770 1210',M,PH-31,WIDTH);
    c.textAlign='right';c.fillText(page+'/'+total,PW-M,PH-31);c.textAlign='left';
    return {canvas,c,y:190};
  }
  function wrap(c, str, max) {
    const lines=[];let line='';
    const split=String(str).split(/\s+/).filter(Boolean);
    for(const word of split) {
      if(c.measureText(word).width>max) {
        if(line){lines.push(line);line='';}
        let part='';for(const ch of Array.from(word)){if(part&&c.measureText(part+ch).width>max){lines.push(part);part='';}part+=ch;}line=part;continue;
      }
      if(line&&c.measureText(line+' '+word).width>max){lines.push(line);line=word;}else line+=(line?' ':'')+word;
    }
    if(line)lines.push(line);return lines;
  }
  function paragraph(p,text,size=12,color=INK,bold=false,lead=17) {
    const c=p.c;c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px Arial, sans-serif';
    const lines=wrap(c,text,WIDTH);
    for(const ln of lines){if(p.y>PH-70)throw new Error('The document is too long; shorten the supplied fields.');c.direction='inherit';c.fillText(ln,M,p.y,WIDTH);p.y+=lead;}
    p.y+=8;
  }
  function label(p,k,v){paragraph(p,k.toUpperCase(),9,'#766037',true,12);paragraph(p,v||'Not applicable',12,NAVY,true,16);}
  function clause(p,k,v){paragraph(p,k,13,NAVY,true,16);paragraph(p,v,11,INK,false,15);}
  function initials(p){
    const c=p.c;const gap=40,w=(WIDTH-gap)/2,cols=[M,M+w+gap],y=p.y+25;c.strokeStyle='#9EABBC';c.lineWidth=.8;c.fillStyle=INK;c.font='bold 9px Arial,sans-serif';
    for(let i=0;i<2;i++){const x=cols[i];c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();c.fillText(i===0?'NEXTGENZ CENTRE representative':'Applicant / authorised representative',x,y+14,w);c.font='10px Arial,sans-serif';c.fillText('Name: ___________________________',x,y+33,w);c.fillText('Date: ____________________________',x,y+52,w);c.font='bold 9px Arial,sans-serif';}
    p.y=y+75;
  }
  function bytesPDF(canvases) {
    // JPEG images are embedded in A4 PDF pages (not a browser print dialog). Fonts and
    // international names are rendered locally by Canvas. The resulting PDF is image-based.
    const bytes=[], offsets=[0];let pos=0;
    const add=b=>{if(typeof b==='string')b=enc.encode(b);bytes.push(b);pos+=b.length;};
    add('%PDF-1.4\n%âãÏÓ\n');
    const obj=(id,parts)=>{offsets[id]=pos;add(id+' 0 obj\n');for(const b of parts)add(b);add('\nendobj\n');};
    obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2,['<< /Type /Pages /Count '+canvases.length+' /Kids ['+canvases.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
    canvases.forEach((canvas,i)=>{
      const id=3+i*3,img=id+1,stream=id+2;
      const jpeg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),s=>s.charCodeAt(0));
      obj(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+img+' 0 R >> >> /Contents '+stream+' 0 R >>']);
      obj(img,['<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n',jpeg,'\nendstream']);
      const cmd='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q\n';
      obj(stream,['<< /Length '+enc.encode(cmd).length+' >>\nstream\n',cmd,'endstream']);
    });
    const xref=pos;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(bytes,{type:'application/pdf'});
  }
  const dateText = iso=> new Date(iso).toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'short',day:'numeric'});
  function download(blob,name) {
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function agreement(record) {
    const d=validate(record), image=await logo(), ref=bounded(record.id,100);
    const p=createPage('Recruitment agreement','Proposed education recruitment partnership',image,'DRAFT · NOT AN APPOINTMENT · SUBJECT TO APPROVAL',1,2);
    label(p,'Applicant',d.name);
    label(p,'Applicant type',d.kind==='organisation'?'Organisation — authorised contact':'Individual recruiter');
    if(d.organisation)label(p,'Organisation',d.organisation);
    label(p,'Country of operation',d.country);
    label(p,ref.startsWith('draft-')?'Local draft reference (not submitted)':'Application reference',ref);
    clause(p,'1. Proposed role and scope','The parties propose a recruitment relationship for international students seeking study in Malaysia. Exclusivity, scope, territory, named institutions and activities require written approval. This draft does not confer employment, agency authority, or power to bind NEXTGENZ CENTRE.');
    clause(p,'2. Student protection and accuracy','All course, admission, visa, scholarship and fee information must be verified. No guarantees, false claims, unauthorised branding or misleading affiliation. No student funds may be collected on behalf of NEXTGENZ CENTRE without separate written authorisation.');
    clause(p,'3. Personal data','Use applicant and student information only for authorised purposes; use secure channels, obtain the necessary consent, limit disclosure, and protect records. See the privacy notice at www.nextgenzcentre.space/privacy-policy.html. Do not request unnecessary identity documents.');
    const q=createPage('Recruitment agreement','Terms for owner review and signatures',image,'DRAFT · NO LEGAL OR FINANCIAL COMMITMENT',2,2);
    label(q,ref.startsWith('draft-')?'Local draft reference (not submitted)':'Application reference',ref);
    clause(q,'4. Commission and payments','No commission rate, entitlement or payment is promised by this draft. Any agreed commission amount, eligibility, payment milestone, currency, invoicing, refund or reversal, taxes and conditions must be specified in a separately approved written schedule.');
    clause(q,'5. Duration and termination','Effective date, term, notice period, renewal, termination and outstanding obligations are to be agreed in writing. Neither party is bound by this draft; any authorised recruiter status depends on approval and a duly executed agreement.');
    clause(q,'6. Approval and signatures','Management must review the final agreement and all commercial terms. Both parties must sign the approved final version. Blank lines below do not represent signatures or approval. The applicant may request a corrected draft before signing.');
    paragraph(q,'Effective date: _____________________     End date: _____________________',11,NAVY,false,16);
    paragraph(q,'Approved commercial schedule reference: ______________________________',11,NAVY,false,16);
    paragraph(q,'Approved final version / actual signatures only',12,NAVY,true,17);
    initials(q);
    paragraph(q,'Important: this generated draft is for discussion only. NEXTGENZ CENTRE does not appoint the applicant until the final agreement is approved and signed.',11,INK,true,15);
    return bytesPDF([p.canvas,q.canvas]);
  }
  async function acknowledgement(record) {
    const d=validate(record), image=await logo();
    const p=createPage('Application acknowledgement','Recruitment partnership onboarding',image,'PENDING REVIEW · NO RECRUITER AUTHORITY',1,1);
    label(p,'Applicant',d.name);if(d.organisation)label(p,'Organisation',d.organisation);label(p,'Applicant type',d.kind==='organisation'?'Organisation contact':'Individual');label(p,'Country',d.country);label(p,'Application reference',bounded(record.id,100));
    label(p,'Received',dateText(record.submittedAt));
    paragraph(p,'Your registration request is recorded. NEXTGENZ CENTRE will review the details and discuss the draft agreement and any commercial terms. Please keep your reference for correspondence.',13,INK,false,18);
    paragraph(p,'This acknowledgment is not an appointment certificate or permission to recruit, collect funds, make commitments or use NEXTGENZ CENTRE branding.',13,NAVY,true,18);
    return bytesPDF([p.canvas]);
  }
  async function certificate(record) {
    if(!record||!record.code||!record.reference)throw new Error('No server-verified certificate was returned.');
    const img=await logo(),sample=record.sample===true,p=createPage('Recruiter appointment certificate','Authorised education recruitment relationship',img,sample?'SAMPLE · NO APPOINTMENT · SYNTHETIC QA ONLY':'ISSUED BY NEXTGENZ CENTRE · VERIFY BEFORE RELYING',1,1);
    p.y=214;paragraph(p,'This certifies that',15,NAVY,true,20);paragraph(p,bounded(record.name),23,NAVY,true,29);
    if(record.organisation)paragraph(p,'Representing: '+bounded(record.organisation),14,INK,true,18);
    paragraph(p,sample?'This is a sample layout using synthetic details. It does not appoint or authorise any person.':'is appointed as an authorised student recruiter for NEXTGENZ CENTRE, solely subject to the approved and signed recruitment agreement.',13,INK,false,19);
    label(p,'Certificate reference',bounded(record.reference,100));
    label(p,'Effective date / expiry',dateText(record.effective)+' – '+dateText(record.expires));
    paragraph(p,'This is not employment, a government or university appointment, or authority to collect money or bind NEXTGENZ CENTRE. Check current certificate status before relying on it.',11,INK,false,15);
    paragraph(p,'Verify the signed record at www.nextgenzcentre.space/agent-certificate-check.html. Enter the digital verification code below as one line, without spaces.',11,NAVY,true,15);
    paragraph(p,record.code,8,INK,false,11);
    return bytesPDF([p.canvas]);
  }
  window.NextGenzAgentDocuments={validate,agreement,acknowledgement,certificate,download};
})();
