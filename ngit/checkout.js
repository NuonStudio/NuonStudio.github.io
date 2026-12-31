// Both currencies use one public product. Never forward page parameters to checkout.
(() => {
  const portal = document.querySelector('[data-portal-id]');
  const business = portal?.dataset.portalId;
  if (business && /^[A-Za-z0-9_-]{1,128}$/.test(business)) {
    portal.querySelector('a').href = 'https://customer.dodopayments.com/login/' + business;
    portal.hidden = false;
  }

  const store = document.querySelector('[data-store="dodo"]');
  const product = store?.dataset.productId;
  if (!/^pdt_[A-Za-z0-9_-]{1,124}$/.test(product)) return;

  const currency = store.querySelector('select');
  const buy = store.querySelector('a');
  const checkout = new URL('https://checkout.dodopayments.com/buy/' + product);
  checkout.searchParams.set('quantity', '1');
  checkout.searchParams.set('showDiscounts', 'false');
  checkout.searchParams.set('showCurrencySelector', 'false');
  function updateLink() {
    checkout.searchParams.set('paymentCurrency', currency.value === 'CNY' ? 'CNY' : 'USD');
    buy.href = checkout.href;
  }
  function defaultCurrency() {
    currency.value = document.documentElement.lang === 'zh-CN' ? 'CNY' : 'USD';
    updateLink();
  }
  defaultCurrency();
  document.addEventListener('localechange', defaultCurrency);
  currency.addEventListener('change', () => {
    document.removeEventListener('localechange', defaultCurrency);
    updateLink();
  });
  window.addEventListener('pageshow', updateLink);
  document.querySelector('[data-i18n="salesPending"]').hidden = true;
  document.querySelector('[data-i18n="checkoutHelp"]').hidden = false;
  store.hidden = false;
})();
