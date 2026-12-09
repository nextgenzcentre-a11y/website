(() => {
  const offer = document.querySelector('[data-ep-offer-end]');
  if (!offer || Date.now() < Date.parse(offer.dataset.epOfferEnd)) return;
  offer.querySelectorAll('[data-ep-valid]').forEach((el) => { el.hidden = true; });
  offer.querySelectorAll('[data-ep-expired]').forEach((el) => { el.hidden = false; });
})();
