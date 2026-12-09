(() => {
  const camp = document.querySelector('[data-winter-comic]');
  if (!camp || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const selected = camp.querySelectorAll('.wc-info, .wc-study, .wc-activity, .wc-stay, .wc-route, .wc-close');
  const observe = new IntersectionObserver((entries) => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.setAttribute('data-wc-arrived', '');
      observe.unobserve(target);
    }
  }, { threshold: 0.12 });
  selected.forEach((card) => {
    const position = Math.max(0, Array.from(card.parentElement.children).indexOf(card));
    card.style.setProperty('--wc-entrance-delay', Math.min(position, 3) * 55 + 'ms');
    observe.observe(card);
  });
})();
