'use strict';
// The Sri Lankan landing page is an en-LK alternate. Reuse the finished English
// edition (including responsive artwork), retaining its regional planning advice.
const fs = require('node:fs');
const path = require('node:path');
const {load} = require('cheerio');
const root = path.resolve(__dirname,'../../guides');
const file = path.join(root,'winter-camp-malaysia-from-sri-lanka.html');
const region = load(fs.readFileSync(file,'utf8'));
const $ = load(fs.readFileSync(path.join(root,'winter-camp-malaysia/index.html'),'utf8'));
const planning = region('main section').has('ol').first();
const quote = region('main a[href^="https://wa.me/"]').first();
const email = region('main a[href^="mailto:"]').first();
const budget = region('main section').has('table').find('p').last();
if (!planning.length || !budget.length || !quote.length || !email.length) {
  throw Error('Missing Sri Lankan camp planning information');
}
$('html').attr('lang','en-LK');
const seo='title,meta[name=description],meta[property^="og:"],meta[name^="twitter:"],link[rel=canonical],script[type="application/ld+json"]';
$(seo).remove();
$('head').append(region(seo).toString());
$('#winter-title').text(region('main h1').text());
$('.wc-cover-copy>p').first().text(region('main p').first().text());
$('.wc-cover-copy .wc-action,.wc-close .wc-action').not('.alt').attr('href',quote.attr('href')).text(quote.text());
$('.wc-close').append(email.attr('class','wc-action alt').attr('data-ps-control','secondary').toString());
$('#ng-winter-compare').attr('data-market','en-LK').prepend('<span id="camp-options"></span>')
  .append(budget.attr('class','wc-caption').toString());
$('#ng-winter-compare').append($('<div class="wc-booking-note">').html(planning.html()));
fs.writeFileSync(file,$.html());
