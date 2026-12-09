// Use the education-site chrome around the public storefront, not inside its
// cart, product viewer or checkout flow. Keep the NEXORA's own retail controls.
const fs=require('node:fs'),path=require('node:path'),{load}=require('cheerio');
const {root,header,footerStyles,publicStyles}=require('./public-theme.cjs');
function storefrontShell(sharedFooter) {
  const file=path.join(root,'shop/index.html');
  const $=load(fs.readFileSync(file,'utf8'));
  if($('[data-site-header]').length)throw Error('Storefront source already has shared navigation');
  const retail=$('body>header.nav'),support=$('body>footer');
  if(retail.length!==1||support.length!==1||retail.find('#cart-open').length!==1||$('#cart').length!==1)throw Error('Storefront retail navigation shape changed');
  retail.before(header('en',{}));
  retail.find('a.brand').remove();
  retail.attr('aria-label','Nexora store controls');
  $('body').addClass('ng-nextgenz-storefront');
  support.replaceWith('<aside class="nexora-store-footer" aria-label="Nexora shop and checkout information">'+support.html()+'</aside>'+sharedFooter);
  $('head').append(footerStyles.replace('site-footer.css','site-footer.css?v=20261209-footer')+publicStyles+'<script src="/assets/public-navigation.js?v=20261209-public-routes" defer></script>');
  $('head link[href*="/shop/shop.css"]').attr('href',(_,url)=>url.replace(/\?.*$/,'')+'?v=20261209-home');
  fs.writeFileSync(file,$.html());
}
module.exports={storefrontShell};
