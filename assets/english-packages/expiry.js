(() => {
  for (const offer of document.querySelectorAll('[data-ep-offer-end]')) {
    const end = Date.parse(offer.dataset.epOfferEnd);
    if (!Number.isFinite(end) || Date.now() < end) continue;
    offer.querySelectorAll('[data-ep-valid]').forEach((el) => { el.hidden = true; });
    offer.querySelectorAll('[data-ep-expired]').forEach((el) => { el.hidden = false; });
  }
})();

(() => {
  const opened = new Set();
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('details[data-print-expand]').forEach(el => {
      if (el.open || el.closest('[hidden]')) return;
      opened.add(el);
      el.open = true;
    });
  });
  window.addEventListener('afterprint', () => {
    opened.forEach(el => { el.open = false; });
    opened.clear();
  });
})();
