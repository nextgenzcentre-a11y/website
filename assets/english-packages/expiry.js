(() => {
  for (const offer of document.querySelectorAll('[data-ep-offer-end]')) {
    const end = Date.parse(offer.dataset.epOfferEnd);
    if (!Number.isFinite(end) || Date.now() < end) continue;
    offer.querySelectorAll('[data-ep-valid]').forEach((el) => { el.hidden = true; });
    offer.querySelectorAll('[data-ep-expired]').forEach((el) => { el.hidden = false; });
  }
})();
