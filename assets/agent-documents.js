/* NextGenz recruitment documents: local browser-only PDF rendering. No document or
 * applicant data is sent to a vendor. The agreement is always an unsigned review
 * draft. The issuer must obtain certificates from the protected administrator API. */
(() => {
  'use strict';
  const BRAND='NEXTGENZ CENTRE', REG='SSM Reg: 202603180524 (003868479-T)';
  const SITE='nextgenzcentre.space', CONTACT='admission@nextgenzcentre.space', PHONE='+60 11-6770 1210';
  const NAVY='#0F1F38', GOLD='#C5A059', WHITE='#FFFFFF', INK='#26354C', CREAM='#FAF7F0', TAN='#88692E';
  const PW=595.28, PH=841.89, SCALE=2.5, M=45, WIDTH=PW-2*M, BOTTOM=PH-69;
  const SANS='Arial, "Noto Naskh Arabic", "DejaVu Sans", sans-serif';
  const SERIF='Georgia, "Noto Naskh Arabic", serif';
  const enc=new TextEncoder(), rtl=s=>/^\s*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(String(s));
  const bounded=(input,max=120)=>{
    const s=String(input??'').normalize('NFC').trim().replace(/\s+/g,' ');
    if(/[\u0000-\u001f\u007f]/.test(s)||s.length>max)throw new Error('Please check the field length.');
    return s;
  };
  function validate(data){
    const kind=data.kind;
    if(kind!=='individual'&&kind!=='organisation')throw new Error('Select the applicant type.');
    const name=bounded(data.name),organisation=bounded(data.organisation),country=bounded(data.country,80);
    const email=bounded(data.email,160).toLowerCase(),phone=bounded(data.phone,40);
    if(name.length<2||country.length<2||kind==='organisation'&&organisation.length<2)throw new Error('Enter your full name, country and organisation (if applicable).');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Enter a valid email address.');
    if(!/^\+?[\d ()-]{7,40}$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>16)throw new Error('Enter a valid phone number including country code.');
    return {kind,name,organisation:kind==='organisation'?organisation:'',country,email,phone};
  }
  const logo=()=>new Promise(resolve=>{
    const x=new Image();x.onload=()=>resolve(x);x.onerror=()=>resolve(null);
    // Genuine transparent crest already present in the repository; no rectangular backing.
    x.src='/assets/brand/nextgenz-official-crest-fallback.png';
  });
  function page(w=PW,h=PH){
    const canvas=document.createElement('canvas');canvas.width=Math.round(w*SCALE);canvas.height=Math.round(h*SCALE);
    const c=canvas.getContext('2d');c.scale(canvas.width/w,canvas.height/h);
    c.fillStyle=WHITE;c.fillRect(0,0,w,h);c.textBaseline='alphabetic';
    return {canvas,c,w,h,overlays:[],y:0};
  }
  function style(c,size=11,color=INK,bold=false,family=SANS){
    c.font=(bold?'bold ':'')+size+'px '+family;c.fillStyle=color;c.textAlign='left';c.direction='ltr';
  }
  function text(c,s,x,y,size=11,color=INK,bold=false,family=SANS,align='left',direction='ltr'){
    style(c,size,color,bold,family);c.textAlign=align;c.direction=direction;c.fillText(String(s),x,y);
  }
  function line(c,x,y,w,color=GOLD,thickness=.8){c.strokeStyle=color;c.lineWidth=thickness;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();}
  function drawCrest(c,img,x,y,h){if(img){const w=h*img.width/img.height;c.drawImage(img,x,y,w,h);return w;}return 0;}
  function wrap(c,str,max){
    const lines=[];let current='';
    for(const word of String(str).split(/\s+/).filter(Boolean)){
      if(c.measureText(word).width>max){
        if(current){lines.push(current);current='';}
        const graphemes=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word)].map(v=>v.segment):Array.from(word);
        let part='';for(const ch of graphemes){if(part&&c.measureText(part+ch).width>max){lines.push(part);part='';}part+=ch;}current=part;continue;
      }
      if(current&&c.measureText(current+' '+word).width>max){lines.push(current);current=word;}else current+=(current?' ':'')+word;
    }
    if(current)lines.push(current);return lines.length?lines:[''];
  }
  function block(c,s,x,y,w,{size=10.7,color=INK,bold=false,lead=14,align='left',family=SANS,direction=rtl(s)?'rtl':'ltr'}={}){
    style(c,size,color,bold,family);c.direction=direction;c.textAlign=align==='center'?'center':direction==='rtl'?'right':'left';
    const xx=align==='center'?x+w/2:direction==='rtl'?x+w:x,lines=wrap(c,s,w);
    lines.forEach((ln,i)=>c.fillText(ln,xx,y+i*lead));
    return y+lines.length*lead;
  }
  function check(p,y){if(y>BOTTOM)throw new Error('The document layout cannot fit these fields. Please use a shorter legal name or contact management.');}
  function paragraph(p,s,{size=10.7,color=INK,bold=false,lead=14,gap=6}={}){
    const end=block(p.c,s,M,p.y,WIDTH,{size,color,bold,lead});check(p,end);p.y=end+gap;
  }
  function clause(p,k,v){
    const compact=p.compact;check(p,p.y+24);text(p.c,k,M,p.y,compact?12:13,NAVY,true,SERIF);p.y+=compact?15:17;
    paragraph(p,v,{size:compact?10.2:10.5,lead:compact?12.6:13.6,gap:compact?5:9});
  }
  function watermark(c,w,h,s,size=43){
    c.save();c.translate(w/2,h/2);c.rotate(-.48);c.globalAlpha=.065;
    text(c,s,0,0,size,NAVY,true,SANS,'center');c.restore();
  }
  function portrait(img,title,subtitle,ref,n,total,status='DRAFT · NOT SIGNED OR EFFECTIVE'){
    const p=page(),c=p.c;
    watermark(c,PW,PH,status.startsWith('DRAFT')?'DRAFT · NOT IN FORCE':'PENDING REVIEW');
    const cw=drawCrest(c,img,M,32,46);
    const x=M+(cw?cw+14:0);
    text(c,BRAND+'  /  '+subtitle.toUpperCase(),x,40,8.1,TAN,true,SANS);
    const titleLines=block(c,title,x,63,PW-M-x,{size:20,color:NAVY,bold:true,lead:22,family:SERIF});
    text(c,REG+'  ·  '+SITE,x,titleLines+1,8.2,INK,false,SANS);
    const hy=Math.max(99,titleLines+16);
    line(c,M,hy,WIDTH);
    c.fillStyle=CREAM;c.fillRect(M,hy+10,WIDTH,26);
    const refText=ref?'Reference: '+ref:status;
    block(c,refText,M+8,hy+26,WIDTH-16,{size:9.2,color:NAVY,bold:true,lead:10});
    p.y=hy+55;
    line(c,M,PH-49,WIDTH);
    text(c,status,M,PH-34,8.4,TAN,true,SANS);
    text(c,n+' / '+total,PW-M,PH-34,9,INK,false,SANS,'right');
    text(c,SITE+'  ·  '+PHONE,M,PH-20,8.3,INK,false,SANS);
    return p;
  }
  function table(p,rows,labelWidth=145){
    const c=p.c,x=M,y0=p.y-12;
    let y=y0;
    for(const [key,val] of rows){
      const v=String(val||'To be completed before execution'),cellW=WIDTH-labelWidth-18;
      style(c,10.1,INK,false);const vLines=wrap(c,v,cellW);
      style(c,9.7,NAVY,true);const lLines=wrap(c,key,labelWidth-16);
      const h=Math.max(26,Math.max(vLines.length,lLines.length)*13+13);
      check(p,y+h);
      c.fillStyle=CREAM;c.fillRect(x,y,labelWidth,h);c.fillStyle='#FCFCFB';c.fillRect(x+labelWidth,y,WIDTH-labelWidth,h);
      line(c,x,y+h,WIDTH,'#D9D0C2',.7);
      block(c,key,x+8,y+16,labelWidth-16,{size:9.7,bold:true,color:NAVY,lead:13});
      block(c,v,x+labelWidth+9,y+16,cellW,{size:10.1,color:INK,lead:13});
      y+=h;
    }
    p.y=y+20;
  }
  function tierTable(p){
    const c=p.c,y=p.y-10,lh=55,w=(WIDTH-12)/2;
    for(const [x,rate,label] of [[M,'40%','Qualifying students 1–10'],[M+w+12,'60%','Qualifying student 11 onward']]){
      c.fillStyle=CREAM;c.fillRect(x,y,w,lh);line(c,x,y,w,GOLD,2);
      text(c,rate,x+13,y+28,24,NAVY,true,SERIF);
      text(c,label,x+13,y+44,9.8,TAN,true);
    }
    p.y=y+lh+20;
  }
  function signatureColumns(p){
    const c=p.c,w=(WIDTH-26)/2,y=p.y+6;
    for(const [x,label] of [[M,'For NEXTGENZ CENTRE'],[M+w+26,'Agent / authorised representative']]){
      text(c,label,x,y,11,NAVY,true);
      text(c,'Name / position',x,y+20,9.5,INK);
      line(c,x,y+34,w,'#8190A3');
      text(c,'Actual signature',x,y+50,9.5,INK);
      line(c,x,y+77,w,'#8190A3');
      text(c,'Date signed',x,y+94,9.5,INK);
      line(c,x,y+108,w,'#8190A3');
    }
    p.y=y+128;check(p,p.y);
  }
  function bytesPDF(pages){
    // Local image-based body preserves shaping and print layout. The certificate's
    // verification code is embedded as standard selectable ASCII Courier text.
    const chunks=[],offsets=[0];let pos=0;
    const add=b=>{if(typeof b==='string')b=enc.encode(b);chunks.push(b);pos+=b.length;};
    add('%PDF-1.4\n%âãÏÓ\n');
    const obj=(id,parts)=>{offsets[id]=pos;add(id+' 0 obj\n');for(const b of parts)add(b);add('\nendobj\n');};
    const fontId=3+pages.length*3,any=pages.some(p=>p.overlays.length);
    obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2,['<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
    pages.forEach((p,i)=>{
      const id=3+i*3,img=id+1,stream=id+2,{canvas,w,h,overlays}=p;
      const jpeg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.96).split(',')[1]),s=>s.charCodeAt(0));
      const resources='<< /XObject << /Im0 '+img+' 0 R >>'+(overlays.length?' /Font << /FVerify '+fontId+' 0 R >>':'')+' >>';
      obj(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources '+resources+' /Contents '+stream+' 0 R >>']);
      obj(img,['<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n',jpeg,'\nendstream']);
      const esc=s=>s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
      let cmd='q '+w+' 0 0 '+h+' 0 0 cm /Im0 Do Q\n';
      for(const o of overlays)cmd+='BT /FVerify '+o.size+' Tf 0.06 0.12 0.22 rg 1 0 0 1 '+o.x+' '+(h-o.y)+' Tm ('+esc(o.text)+') Tj ET\n';
      obj(stream,['<< /Length '+enc.encode(cmd).length+' >>\nstream\n',cmd,'endstream']);
    });
    if(any)obj(fontId,['<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>']);
    const xref=pos;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  const dateText=iso=>{
    const d=new Date(iso);if(!iso||Number.isNaN(+d))throw new Error('Invalid document date.');
    return d.toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'short',day:'numeric'});
  };
  function download(blob,name){
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function agreement(record){
    const d=validate(record),img=await logo(),ref=bounded(record.id,100);
    if(!ref)throw new Error('No application or local draft reference.');
    const local=ref.startsWith('draft-'),tag=(local?'LOCAL DRAFT (NOT SUBMITTED) · ':'APPLICATION · ')+ref;
    const p=portrait(img,'Student Recruitment and Referral Agent Agreement','Agreement · V3',tag,1,4);
    paragraph(p,'Proposed parties and appointment details. This review copy does not confer authority, payment entitlement or an appointment.',{size:10.6,lead:13});
    table(p,[
      ['Company',BRAND+' · '+REG],
      ['Company contact',CONTACT+' · '+PHONE+' · '+SITE],
      ['Agent legal name',d.kind==='organisation'?d.organisation:d.name],
      ['Agent type',d.kind==='organisation'?'Organisation / agency':'Individual recruiter'],
      ['Authorised contact',d.name],
      ['Country of operation',d.country],
      ['Agent email / phone',d.email+' · '+d.phone]
    ],130);
    clause(p,'1. Appointment and term','The Company proposes a non-exclusive independent recruitment relationship for eligible international students seeking study in Malaysia, subject to the approved scope and the executed agreement. No appointment begins before Company approval, verified identity, and signatures of both authorised parties. Proposed term: 12 months from the approved effective date; renewal by new written agreement.');
    clause(p,'2. Independent status and authority','The Agent is an independent contractor, not an employee, partner or representative of an institution or government. The Agent cannot bind either party or an institution, issue offers or discounts, sign for students, or appoint sub-agents without written consent.');
    clause(p,'3. Student introductions','Record informed student consent and submit referrals using the authorised channel. NextGenz must confirm ownership and eligibility. The same student counts only once; a duplicate, existing or transferred lead is excluded unless the Company records an approved correction. No false documents or improper inducement.');
    clause(p,'4. Student-first conduct','Use current verified programme, admission, visa and fee information; disclose relevant conflicts and commissions as required. Never guarantee admission, funding, student-pass approval, processing time or employment. Do not retain passports or originals to pressure students.');
    const q=portrait(img,'Terms and obligations','Agreement · V3',tag,2,4);q.compact=true;
    clause(q,'5. Fees and handling of money','No upfront fee is charged by NextGenz to become a recruiter. Do not request or collect student money on behalf of the Company or an institution without specific written authority and an official receipt. Do not charge or misrepresent NextGenz’s placement service as compulsory. Return unauthorised collections and notify the Company.');
    clause(q,'6. Commission entitlement','Only the signed commercial schedule on page 3 applies. Commission is not a percentage of tuition, visa fees, deposits or other student charges. No payment accrues merely from an enquiry, application, offer, visa approval or unsigned draft.');
    clause(q,'7. Personal data and security','Comply with the Malaysian Personal Data Protection Act 2010 as amended, and applicable laws. Provide appropriate notice and record consent before collection and authorised disclosures; follow applicable safeguards for sensitive data, minors and cross-border transfers. Minimise data, use protected channels, restrict access, and delete or return records when no longer needed, subject to lawful retention. Promptly notify NextGenz of suspected or actual incidents (target within 24 hours as a contractual escalation), and assist required legal notifications.');
    clause(q,'8. Brand, confidentiality and records','Use genuine Company branding only with written permission, during the appointment and approved scope. Protect confidential and non-public information during and after the term. Maintain accurate referral, consent and reconciliation records; provide relevant evidence when reasonably requested, without unnecessary personal data.');
    clause(q,'9. Responsibility and compliance','Act professionally, honestly and lawfully. Each party is responsible for loss arising from its own breach, misuse of information, misrepresentation or unauthorised collection. Liability caps, indemnities, insurance and enforceability require qualified Malaysian legal review before signing.');
    clause(q,'10. Suspension and ending','Either party may give 30 days’ written notice. The Company may suspend recruitment access or revoke the certificate immediately for serious misconduct, fraud, unauthorised money collection, data incident or material breach, subject to applicable law. Stop using branding and authority when suspended, terminated or expired.');
    clause(q,'11. Outstanding obligations','On ending, cooperate on accepted referrals, return or safely destroy materials and data, and reconcile records within seven days where practicable. Accrued eligible balances for accepted pre-ending referrals follow page 3; no new referrals count after ending. Confidentiality, data, records, settlement and dispute provisions survive.');
    clause(q,'12. Notices and disputes','Use verified written business contacts and acknowledge delivery. Seek a good-faith resolution within 30 days. Proposed Malaysian law and courts, assignment restrictions, severability, entire agreement and written signed variations are subject to final qualified legal review.');
    const a=portrait(img,'Commercial schedule','Agreement · V3',tag,3,4);
    paragraph(a,'Marginal commission share — proposed written terms for the approved recruitment agreement.',{size:10.8,bold:true,color:NAVY,lead:14,gap:8});
    tierTable(a);
    clause(a,'Calculation base','Commission share applies to the actual net agency commission received and retained by NextGenz from an authorised education provider for the qualifying referral, never to the student’s tuition, fees or visa charges. Store the documented retained amount in MYR cents. Where provider payment is foreign currency, use the evidenced MYR net receipt or documented actual conversion.');
    clause(a,'Qualifying student and count','One unique student qualifies only after NextGenz verifies the accepted referral, successful eligible enrolment, applicable student payment to the provider, and cleared provider commission received by NextGenz. Pending, duplicate, ineligible or unreceived entries do not count. Record the first cleared verified receipt chronologically, with an immutable audit entry and a consistent tie sequence.');
    clause(a,'Marginal rates and anniversary','Students 1–10 qualify at 40%; the 11th and subsequent qualifying entries in that contract year at 60%. The original rate is locked for each entry. No retroactive recalculation of earlier rates. Count resets on the effective appointment anniversary in Malaysia time; 29 February anniversaries fall on 28 February in non-leap years. First receipts belong to the applicable contract year; later adjustments stay with the original entry.');
    clause(a,'Monthly settlement and evidence','Reconcile monthly in arrears after verification of cleared receipts, eligibility and relevant invoicing or supporting records. The Company confirms balances and payment status manually; there is no automatic payment, advance, minimum or guarantee. Each party accounts for applicable taxes and lawful withholding; document actual currency conversion and adjustments.');
    clause(a,'Refunds, cancellation and reconciliation','A refund, reversal, withdrawal, provider chargeback or correction adjusts the student’s originally retained amount at the locked original rate, not a new tier. Fully cancelled or zero-retained entries cease counting toward future threshold awards; preserve their audit history and do not change other students’ prior rates. Partial reversals retain their count while an eligible positive amount remains. Record negative or overpaid balances for reconciliation or lawful recovery, not automatic collection.');
    const c=a.c,by=a.y-4;
    check(a,by+53);c.fillStyle=CREAM;c.fillRect(M,by-13,WIDTH,60);
    text(c,'Illustrative example — not a promised provider rate',M+10,by+2,10,NAVY,true);
    block(c,'If 11 eligible students each yield RM1,000 net agency commission: 10 × RM400 + 1 × RM600 = RM4,600. First 10 stay at 40%; the 11th is 60%.',M+10,by+17,WIDTH-20,{size:10.2,lead:12.5,color:INK});
    a.y=by+63;
    const s=portrait(img,'Appointment schedule and execution','Agreement · V3',tag,4,4);
    paragraph(s,'The proposed scope below applies only after written Company approval and both parties’ actual signatures. This unsigned review copy is not enforceable as an appointment.',{size:10.5,lead:14,bold:true,color:NAVY,gap:7});
    table(s,[
      ['Proposed role','Authorised student recruitment and referral agent (independent contractor)'],
      ['Proposed market',d.country+' — final territory and any restrictions confirmed in writing'],
      ['Institutions / courses','Only providers, courses and activities approved by NextGenz in writing; no implied institutional authority'],
      ['Exclusivity','Non-exclusive'],
      ['Referral channel','Protected NextGenz recruiter portal / approved secure channel after activation'],
      ['Commission','Page 3: net cleared retained commission, marginal tiers and verified monthly settlement'],
      ['Effective / end dates','________________________   /   ________________________']
    ],133);
    paragraph(s,'Before signing, verify both parties’ identities, legal entity details, registered addresses and any required registration numbers in a secure manner. Obtain qualified Malaysian legal review of the final terms, applicable data rules, tax/invoicing, liability and execution requirements. Do not sign or activate from this draft alone.',{size:10.5,lead:13.5,gap:8});
    text(s.c,'Execution — actual signatures on the approved final version only',M,s.y,12,NAVY,true,SERIF);s.y+=20;
    signatureColumns(s);
    paragraph(s,'Important: blank lines are not signatures. A certificate is generated only after the authorised administrator verifies the executed agreement, appointee identity, dates and scope; active status is checked in the official verification registry.',{size:10.3,lead:13.2,bold:true,color:NAVY});
    return bytesPDF([p,q,a,s]);
  }
  async function acknowledgement(record){
    const d=validate(record),img=await logo(),ref=bounded(record.id,100);
    if(!ref||ref.startsWith('draft-')||!record.submittedAt)throw new Error('A committed application receipt is required.');
    const p=portrait(img,'Application acknowledgement','Recruitment application',ref,1,1,'PENDING REVIEW · NO RECRUITER AUTHORITY');
    paragraph(p,'Your recruitment application is recorded and remains pending review. Keep the reference for private correspondence.',{size:12,bold:true,color:NAVY,lead:17,gap:10});
    table(p,[
      ['Applicant',d.name],['Applicant type',d.kind==='organisation'?'Organisation contact':'Individual recruiter'],
      ...(d.organisation?[['Organisation',d.organisation]]:[]),['Country',d.country],['Received',dateText(record.submittedAt)]
    ],135);
    clause(p,'What happens next','The Company reviews the details, confirms the scope and discusses the unsigned draft agreement, including the proposed commercial schedule. Only after approval and a duly executed agreement can an authorised administrator issue a certificate.');
    clause(p,'What this acknowledgement does not mean','This receipt is not a recruitment appointment or permission to collect funds, make commitments, recruit in the Company’s name or use its branding. It does not grant a commission, admission, funding or visa approval.');
    paragraph(p,'Contact the Company securely at '+CONTACT+' or '+PHONE+'.',{size:10.5,lead:14});
    return bytesPDF([p]);
  }
  function centerFit(c,s,cx,y,width,{size=28,min=16,maxLines=2,leadScale=1.18,color=NAVY,bold=false,family=SERIF,direction=rtl(s)?'rtl':'ltr'}={}){
    let lines;
    for(let z=size;z>=min;z-=.5){style(c,z,color,bold,family);c.direction=direction;lines=wrap(c,s,width);if(lines.length<=maxLines){size=z;break;}size=z;}
    if(!lines||lines.length>maxLines)throw new Error('Certificate name is too long to fit. Contact management.');
    style(c,size,color,bold,family);c.direction=direction;c.textAlign='center';
    lines.forEach((l,i)=>c.fillText(l,cx,y+i*size*leadScale));
    return y+(lines.length-1)*size*leadScale;
  }
  async function certificate(record){
    if(!record||typeof record.code!=='string'||record.code.length>1800||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(record.code)||!record.reference)throw new Error('No server-verified certificate was returned.');
    const sample=record.sample===true,ref=bounded(record.reference,100),name=bounded(record.name),org=bounded(record.organisation);
    if(name.length<2||(!sample&&!/^NGC-R-[a-f0-9-]{36}$/.test(ref)))throw new Error('Invalid certificate record.');
    // Never invent an issue date, legal signature, institution or scope. Actual
    // authority comes from the signed registry record and active verification.
    const effective=dateText(record.effective),expires=dateText(record.expires);
    if(new Date(record.expires)<new Date(record.effective))throw new Error('Invalid certificate dates.');
    const img=await logo(),p=page(PH,PW),c=p.c,w=p.w,h=p.h;
    c.fillStyle=CREAM;c.fillRect(0,0,w,h);
    c.strokeStyle=NAVY;c.lineWidth=5;c.strokeRect(23,23,w-46,h-46);
    c.strokeStyle=GOLD;c.lineWidth=1;c.strokeRect(30,30,w-60,h-60);
    if(sample)watermark(c,w,h,'SPECIMEN · NOT ISSUED',50);
    if(img)drawCrest(c,img,w/2-28,39,48);
    text(c,BRAND,w/2,99,10,NAVY,true,SANS,'center');
    text(c,'Certificate of Appointment',w/2,130,29,NAVY,true,SERIF,'center');
    text(c,sample?'SPECIMEN — NO APPOINTMENT':'AUTHORISED STUDENT RECRUITMENT REPRESENTATIVE',w/2,149,9.5,TAN,true,SANS,'center');
    text(c,sample?'Synthetic test record only — not a real appointment':'This certifies the appointment of',w/2,169,11,INK,false,SANS,'center');
    const nameEnd=centerFit(c,name,w/2,199,w-144,{size:26,min:17,maxLines:2,color:NAVY,bold:true});
    let yy=nameEnd+17;
    if(org)yy=centerFit(c,org,w/2,yy,w-144,{size:12,min:10,maxLines:2,color:INK,family:SANS})+14;
    line(c,100,yy,w-200,GOLD,.8);
    yy+=15;
    block(c,sample?'This specimen is a layout for review only; it does not appoint or authorise any person.':'as an independent student recruitment and referral representative of NEXTGENZ CENTRE, limited to the scope of the duly approved and signed agreement.',68,yy,w-136,{size:10.2,lead:13,align:'center',color:INK});
    const top=yy+32;
    const col=(w-124)/3;
    line(c,62,top-5,w-124,GOLD,1);
    [[ref,'CERTIFICATE REFERENCE'],[effective,'EFFECTIVE'],[expires,'EXPIRES']].forEach(([value,label],i)=>{
      const x=62+i*col;
      text(c,label,x+col/2,top+8,8.4,TAN,true,SANS,'center');
      centerFit(c,value,x+col/2,top+22,col-15,{size:i===0?8.3:12,min:7,maxLines:i===0?1:2,color:NAVY,bold:true,family:SANS,direction:'ltr'});
    });
    line(c,62,top+40,w-124,GOLD,.8);
    const verifyY=top+54+(record.code.length<300&&nameEnd<210?62:0),codeY=verifyY+28;
    text(c,sample?'Verification (specimen; invalid code)':'Verify against the active signed record',w/2,verifyY,10.5,NAVY,true,SANS,'center');
    text(c,'Open '+SITE+'/agent-certificate-check.html and paste the code as one line.',w/2,verifyY+13,9,INK,false,SANS,'center');
    const code=record.code,codeSize=code.length>900?6.7:7.4,lead=codeSize+1.6,pad=7;
    const maxChars=Math.floor((w-136-2*pad)/(.6*codeSize)),lines=[];
    for(let i=0;i<code.length;i+=maxChars)lines.push(code.slice(i,i+maxChars));
    const codeH=lines.length*lead+2*pad+1;
    if(codeY+codeH>h-66)throw new Error('Verification code and certificate name exceed the available layout.');
    c.fillStyle=WHITE;c.fillRect(68,codeY,w-136,codeH);c.strokeStyle='#D5CBB9';c.lineWidth=.6;c.strokeRect(68,codeY,w-136,codeH);
    lines.forEach((l,i)=>p.overlays.push({text:l,x:68+pad,y:codeY+pad+codeSize+i*lead,size:codeSize}));
    const foot=codeY+codeH+13;
    block(c,'Not employment, government, university or accreditation recognition. No authority to collect funds, bind the Company or guarantee admission or a visa. Valid only within the dates and signed scope while the official verification record is active; subject to suspension or revocation.',62,foot,w-124,{size:8.5,lead:10,align:'center',color:INK});
    text(c,REG+'  ·  '+SITE,w/2,h-37,8.5,INK,false,SANS,'center');
    return bytesPDF([p]);
  }
  window.NextGenzAgentDocuments={validate,agreement,acknowledgement,certificate,download};
})();
