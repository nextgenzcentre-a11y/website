'use strict';
const start='const Footer: React.FC';
const end='// ==== components/EmailAlertsModal';
const brand='{/* Column 1: editable brand identity and SSM number. */}';
const second='{/* Column 2: links exactly aligned with the current Navbar. */}';
const policy='Privacy &amp; Cookies</a>';
const css='.ng-market-footer .ng-footer-brand .ng-footer-social{margin:1rem 0 0;padding-top:.85rem;border-top:1px solid #c5a05955;text-align:center}.ng-market-footer .ng-footer-brand .ng-footer-social-links{display:grid;grid-template-columns:repeat(3,44px);gap:7px;justify-content:center}.ng-market-footer .ng-footer-brand .ng-footer-social-label{text-align:center}.ng-market-footer .ng-footer-brand .ng-footer-social-link:focus-visible{outline:2px solid #f4d99d;outline-offset:2px}.ng-market-footer .ng-footer-legal-links{flex-wrap:wrap;row-gap:.65rem}.ng-market-footer [data-ng-analytics-control]{display:none}html[data-ng-analytics-ready] .ng-market-footer [data-ng-analytics-control]{display:inline}';
function applyFooterLayout(source){
 const from=source.indexOf(start),to=source.indexOf(end,from);
 if(from<0||to<0)throw Error('Footer source not found');
 let footer=source.slice(from,to);
 const socialPattern=/\s*<nav className="ng-footer-social" aria-label="NextGenz social media">[\s\S]*?<\/nav>/g;
 const socials=[...footer.matchAll(socialPattern)];
 if(socials.length!==1||(socials[0][0].match(/className="ng-footer-social-link"/g)||[]).length!==6)throw Error('Expected one set of six social links');
 footer=footer.replace(socialPattern,'');
 const marker=footer.indexOf(brand),next=footer.indexOf(second);
 if(marker<0||next<0)throw Error('Missing shared footer brand column');
 const column=footer.slice(marker,next).replace('className="min-w-0"','className="ng-footer-brand min-w-0"');
 const close=column.lastIndexOf('</div>');
 if(close<0||!column.includes('SSM Reg:'))throw Error('Could not locate end of brand block');
 footer=footer.slice(0,marker)+column.slice(0,close)+socials[0][0].trimEnd()+'\n        '+column.slice(close)+footer.slice(next);
 if(footer.split(policy).length!==2)throw Error('Missing footer privacy link');
 footer=footer.replace(policy,policy+'\n          <a data-ng-analytics-control="true" aria-controls="ng-analytics-preferences" href="/privacy-policy.html#ng-analytics-policy" className="text-slate-400 hover:text-[#C5A059] text-xs transition">Analytics preferences</a>');
 footer=footer.replace('<div className="flex items-center gap-4">\n          <a contentEditable={false} suppressContentEditableWarning href="#contact"', '<div className="ng-footer-legal-links flex items-center gap-4">\n          <a contentEditable={false} suppressContentEditableWarning href="#contact"');
 return source.slice(0,from)+footer+source.slice(to);
}
module.exports={applyFooterLayout,css};
