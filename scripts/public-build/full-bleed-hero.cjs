// Promote the opening image, not later galleries or cards, into the public banner.
const template = {
  common: ['.hero', '.wrap', '.ng-hero-media'],
  stayGuide: ['.stay-hero', '.stay-wrap', '.stay-hero-photo'],
  directory: ['.ng-dir-cover', '.wrap', '.ng-hero-media'],
  summer: ['.sc-hero', '.sc-hero-copy', '.sc-cover'],
  english: ['.ep-hero', '.ep-cover-copy', '.ep-photo'],
  why: ['.ng-why-hero', '.ng-why-hero-copy', '.ng-why-hero-main-photo'],
  course: ['.nz-course-hero', '.nz-course-intro', 'figure'],
  room: ['.hero', '.hero-main', '.portrait'],
  stays: ['.collection-hero', '.collection-intro', '.collection-photos']
};
const style = '<link rel="stylesheet" href="/assets/nextgenz-full-bleed.css?v=20261209-1">';

function fullBleedHero($, main, url) {
  if (main.find('[data-ng-full-bleed]').length) return false;
  const h1 = main.find('h1').first();
  if (!h1.length) return false;
  // Preserve the winter camp's full-width artwork and responsive crops.
  if (h1.closest('.wc-hero').length) return false;
  let hero, copy, img, caption = '', variant;
  for (const [key, [section, content, media]] of Object.entries(template)) {
    const candidate = h1.closest(section);
    const visual = candidate.find(media).first();
    const words = h1.closest(content);
    const image = visual.is('img[src]') ? visual : visual.find('img[src]').first();
    if (!image.length || !words.length) continue;
    [hero, copy, img, caption, variant] = [candidate, words, image, visual.find('figcaption').first().text().trim(), key];
    // Preserve the accommodation hub’s two property links, outside the banner.
    if (key === 'stays') {
      const featured = visual.remove().addClass('ng-fb-featured');
      featured.find('img').removeAttr('fetchpriority').attr('loading','lazy');
      hero.after(featured);
      img = img.clone().attr('alt','');
    }
    break;
  }
  if (!hero) {
    const article = h1.closest('.article');
    const section = article.closest('main > .section');
    const cover = section.find('.ng-editorial-cover').first();
    if (!cover.find('img[src]').length) return false;
    const lead = h1.next('p.intro');
    const actions = (lead.length ? lead : h1).next('p').filter((_,n)=>$(n).find('a[data-ng-action]').length);
    copy = $('<div></div>');
    const crumb = section.find('.crumb').first();
    copy.append(crumb, h1.prev('.eyebrow'), h1, lead, actions);
    img = cover.find('img[src]').first();
    cover.remove();
    hero = $('<section class="ng-fb-editorial"></section>');
    section.before(hero);
    variant = 'editorial';
  }
  if (url === '/about-nextgenz-centre.html') {
    h1.addClass('ng-fb-about-title').html('Meet <span class="accent">NextGenz Centre</span>');
    copy.find('a.button').first().text('Speak to our team');
    copy.find('.eyebrow').first().text('ABOUT US');
  }
  if (variant === 'summer') {
    const wrapper = hero.parent('.sc-wrap');
    if (wrapper.length) {
      copy.prepend(wrapper.children('.sc-crumb').first());
      wrapper.before(hero);
    }
    h1.html('Summer Camp <em>in Malaysia</em>');
  }
  const crumb = hero.find('.crumb,.nz-crumb').first();
  // The breadcrumb belongs to the copy even when the old layout had it as a sibling.
  if (crumb.length && !crumb.parents().toArray().includes(copy[0])) copy.prepend(crumb);
  img.removeAttr('class').removeAttr('style').removeAttr('loading').attr('fetchpriority','high');
  if (img.attr('srcset')) img.attr('sizes','100vw');
  const art = $('<div class="ng-fb-image"></div>').append(img);
  const frame = $('<div class="ng-fb-frame"></div>');
  const words = $('<div class="ng-fb-copy"></div>').append(copy.contents());
  frame.append(words);
  if (caption) frame.append($('<p class="ng-fb-caption"></p>').text(caption));
  // Keep the original section element/ID and H1, but remove obsolete grid styles.
  hero.attr('data-ng-full-bleed',variant).removeAttr('data-ng-public-hero');
  hero.removeAttr('class').empty().append(art,frame);
  if (variant === 'course') hero.parent('.nz-course').addClass('ng-fb-course');
  if (!$('head link[href*="nextgenz-full-bleed.css"]').length) $('head').append(style);
  return true;
}
module.exports = { fullBleedHero };
