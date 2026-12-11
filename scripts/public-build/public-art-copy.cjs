// Public wording describes what people can see, not how it was produced.
'use strict';
function artCopy(text){
 return String(text)
  .replace(/\bNextGenz illustration\s*[·—-]\s*Not a photograph of a real location or event\.?/gi,'')
  .replace(/\s*,?\s*\bfor illustration only\b/gi,'')
  .replace(/\b(?:Comic\s+)?Illustration\s+of\s+/gi,'')
  .replace(/\billustration\s*:\s*/gi,'')
  .replace(/\billustrations\b/gi,'artwork')
  .replace(/\billustration\b/gi,'Artwork')
  .replace(/\billustrated\b/gi,'painted')
  .replace(/\billustrative\b/gi,'example');
}
function publicArtCopy($){
 $('.ps-illustration-label').remove();
 const muted=/^\s*(?:Artwork\s*[·—-]\s*)?Not a photograph of a real location or event\.?\s*$/i;
 $('figcaption,p,small').filter((_,n)=>muted.test($(n).text())).remove();
 $('[alt],[title],[aria-label],meta[name=description],meta[property$=":description"]').each((_,node)=>{
  const el=$(node);
  for(const attr of ['alt','title','aria-label',...(el.is('meta')?['content']:[])]){
   const before=el.attr(attr);if(before&&/illustrat/i.test(before))el.attr(attr,artCopy(before));
  }
 });
 $('body,title,head meta').find('*').addBack().contents().each((_,node)=>{
  if(node.type!=='text'||!node.data||!/illustrat/i.test(node.data)||$(node.parent).closest('script,style,template,pre,code').length)return;
  node.data=artCopy(node.data);
 });
}
module.exports={artCopy,publicArtCopy};
