const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const read = path => readFileSync(path, 'utf8');
const page = read('support/index.html');

test('the home footer and nTerm download area share the same support page', () => {
  const home = read('index.html').match(/<footer\b[\s\S]*?<\/footer>/)[0];
  const actions = read('nterm/index.html').match(/id="download">([\s\S]*?)<\/div>/)[1];
  for (const [base, section] of [['/', home], ['/nterm/', actions]]) {
    const link = [...section.matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .find(([, , content]) => content.includes('data-i18n="supportDevelopment"'));
    assert.ok(link, base);
    const target = new URL(link[1], 'https://nuonstudio.pages.dev' + base);
    assert.equal(target.pathname, '/support/');
    assert.ok(page.includes('rel="canonical" href="' + target.href + '"'));
  }
});

test('both support cards link directly to the verified NuonStudio profiles', () => {
  const profiles = {
    mbd: {url: 'https://mbd.pub/o/NuonStudio', hint: /data-i18n="supportMbdHint">WeChat Pay · Alipay</},
    'ko-fi': {url: 'https://ko-fi.com/nuonstudio', hint: /data-i18n="supportKofiHint">Tip with PayPal</},
  };
  const channels = [...page.matchAll(/<a\b([^>]*data-support="([^"]+)"[^>]*)>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(channels.map(([, , id]) => id), Object.keys(profiles));
  for (const [, attrs, id, body] of channels) {
    assert.equal(attrs.match(/\shref="([^"]+)"/)?.[1], profiles[id].url, id);
    assert.match(attrs, /\srel="[^"]*\bnoreferrer\b/, id);
    assert.match(body, profiles[id].hint, id);
    assert.doesNotMatch(body, /supportPending|Coming soon/, id);
  }
});

test('the support page and entry links have translations for every language', () => {
  const keys = new Set(['supportDevelopment']);
  for (const [, key] of page.matchAll(/data-i18n="([^"]+)"/g)) keys.add(key);
  const locales = {};
  for (const [, lang] of page.matchAll(/<option value="([a-z]+)"/g)) {
    if (lang === 'en') continue;
    runInNewContext(read('locales/' + lang + '.js'), {locales});
    for (const key of keys) assert.ok(locales[lang][key]?.trim(), lang + ' ' + key);
    assert.match(locales[lang].supportMbdHint, /微信或支付宝|WeChat Pay.+Alipay|위챗페이.+알리페이/, lang);
    assert.match(locales[lang].supportKofiHint, /PayPal/, lang);
  }
});
