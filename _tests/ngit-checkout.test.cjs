const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const html = readFileSync('ngit/index.html', 'utf8');
const script = readFileSync('ngit/checkout.js', 'utf8');

function checkout(productId, portalId = '', lang = 'en') {
  const buy = {}, recover = {};
  const currency = new EventTarget();
  const store = {hidden: true, dataset: {productId}, querySelector: s => s === 'select' ? currency : buy};
  const portal = {hidden: true, dataset: {portalId}, querySelector: () => recover};
  const help = {hidden: true}, pending = {hidden: false};
  const elements = {
    '[data-store="dodo"]': store, '[data-portal-id]': portalId === null ? null : portal,
    '[data-i18n="salesPending"]': pending, '[data-i18n="checkoutHelp"]': help,
  };
  const document = Object.assign(new EventTarget(), {
    documentElement: {lang}, querySelector: s => elements[s],
  });
  const window = new EventTarget();
  runInNewContext(script, {document, window, URL});
  return {buy, recover, currency, store, portal, help, pending, document, window};
}

test('sales and key retrieval start hidden and use only public identifiers', () => {
  assert.match(html, /<script src="\.\/checkout\.js\?v=\d+" defer>/);
  assert.match(html, /data-store="dodo" data-product-id="(?:pdt_[\w-]+)?" hidden/);
  assert.match(html, /data-portal-id="[\w-]*" hidden/);
  assert.match(html, /data-i18n="checkoutHelp" hidden/);
  assert.match(html, /<span data-i18n="salesPending">/);
  assert.match(html, /<option value="USD">USD<\/option>\s*<option value="CNY">CNY<\/option>/);
  for (const invalid of ['', 'pdt_', 'pdt_abc?discountCode=test', 'pdt_x/../other', 'https://other.test/']) {
    const {store, buy, pending, help, portal} = checkout(invalid, '../other');
    assert.ok(store.hidden && help.hidden && portal.hidden);
    assert.equal(buy.href, undefined);
    assert.equal(pending.hidden, false);
  }
});

test('one Dodo product supports two explicit currencies with no buyer, price or return parameters', () => {
  const {store, buy, currency, pending, help, document, window} = checkout('pdt_fixture');
  function expectLink(code) {
    assert.equal(currency.value, code);
    const url = new URL(buy.href);
    assert.equal(url.origin + url.pathname, 'https://checkout.dodopayments.com/buy/pdt_fixture');
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      quantity: '1', showDiscounts: 'false', showCurrencySelector: 'false', paymentCurrency: code,
    });
  }
  assert.ok(!store.hidden && !help.hidden && pending.hidden);
  expectLink('USD');
  document.documentElement.lang = 'zh-CN';
  document.dispatchEvent(new Event('localechange'));
  expectLink('CNY');
  currency.value = 'USD';
  currency.dispatchEvent(new Event('change'));
  document.dispatchEvent(new Event('localechange'));
  expectLink('USD');
  currency.value = 'CNY';
  window.dispatchEvent(new Event('pageshow'));
  expectLink('CNY');
  assert.equal(checkout('pdt_fixture', '', 'zh-CN').currency.value, 'CNY');
  assert.equal(checkout('pdt_fixture', null).store.hidden, false);
});

test('pausing sales keeps access to keys through the Dodo email login', () => {
  const {store, portal, recover, pending} = checkout('', 'bus_fixture');
  assert.ok(store.hidden && !pending.hidden && !portal.hidden);
  assert.equal(recover.href, 'https://customer.dodopayments.com/login/bus_fixture');
});
