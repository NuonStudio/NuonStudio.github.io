// Run with node --test _tests/preferences.test.cjs from the site root.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const script = readFileSync('preferences.js', 'utf8');

function start({language = 'zh-CN', search = '', saved = null} = {}) {
  const root = {dataset: {}, style: {}};
  const window = Object.assign(new EventTarget(), {matchMedia: () => ({matches: false})});
  let dictionary, timeout;
  const document = Object.assign(new EventTarget(), {
    documentElement: root, currentScript: {src: 'https://site.test/preferences.js'},
    createElement: () => ({}), head: {append(node) { dictionary = node; }}
  });
  runInNewContext(script, {
    window, document, navigator: {language}, location: {search}, URL, URLSearchParams,
    sessionStorage: {getItem: key => key === 'nuonstudio_lang' ? JSON.stringify(saved) : null},
    setTimeout(fn) { timeout = fn; return 1; }, clearTimeout() { timeout = undefined; }
  });
  return {root, document, window, dictionary, expire() { timeout?.(); }};
}

test('English HTML stays hidden until the first translation is applied', async () => {
  for (const prefs of [
    {language: 'zh-CN'},
    {language: 'en', saved: {system: 'en', value: 'zh'}},
    {language: 'en', search: '?lang=zh'}
  ]) {
    const {root, document, dictionary} = start(prefs);
    assert.equal(dictionary.src.pathname, '/locales/zh.js');
    assert.equal(root.style.visibility, 'hidden');
    dictionary.onload();
    await Promise.resolve();
    assert.equal(root.style.visibility, 'hidden', 'studio.js may still be loading');
    document.dispatchEvent(new Event('localechange'));
    assert.notEqual(root.style.visibility, 'hidden');
  }
});

test('the English page is visible immediately even with a Chinese browser', () => {
  const {root, dictionary} = start({search: '?lang=en'});
  assert.equal(dictionary, undefined);
  assert.notEqual(root.style.visibility, 'hidden');
});

test('a missing or stalled translation script cannot leave the page hidden', () => {
  const failed = start();
  failed.window.dispatchEvent(new Event('load'));
  assert.notEqual(failed.root.style.visibility, 'hidden');
  const stalled = start();
  stalled.expire();
  assert.notEqual(stalled.root.style.visibility, 'hidden');
});
