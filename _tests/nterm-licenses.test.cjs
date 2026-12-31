const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const read = path => readFileSync(path, 'utf8');
const page = read('nterm/licenses/index.html');
const {packages, texts} = JSON.parse(read('nterm/licenses/notices.js')
  .trim().replace(/^const ntermNotices = /, '').replace(/;$/, ''));

test('the public catalog includes only the four featured projects and their own notices', () => {
  assert.deepEqual(packages.map(p => p.name).sort(),
    ['portable-pty', 'regex-automata', 'unicode-segmentation', 'unicode-width']);
  const referenced = new Set();
  for (const pkg of packages) {
    assert.deepEqual(Object.keys(pkg).sort(), ['files', 'license', 'name', 'url']);
    assert.match(pkg.url, /^https:\/\/github\.com\/[\w-]+\/[\w-]+$/);
    assert.ok(pkg.license && pkg.files.length);
    for (const file of pkg.files) {
      assert.deepEqual(Object.keys(file).sort(), ['name', 'text']);
      assert.ok(file.name && texts[file.text].trim());
      referenced.add(file.text);
    }
    if (pkg.name.startsWith('unicode-')) {
      assert.ok(pkg.files.some(file => texts[file.text].includes('UNICODE LICENSE V3')));
    }
  }
  assert.deepEqual(referenced, new Set(texts.keys()));
});

test('both nTerm pages point to the localized catalog and share the GitUI reader', () => {
  assert.match(read('nterm/index.html'), /href="\.\/licenses\/"/);
  assert.match(read('nterm/download/index.html'), /href="\.\.\/licenses\/"/);
  assert.ok(page.includes('https://nuonstudio.github.io/nterm/licenses/'));
  assert.match(page, /assets\/licenses\.js[^>]+data-product="nterm"/);
  assert.match(read('ngit/licenses/index.html'), /assets\/licenses\.js/);
  const locales = {};
  const keys = [...(page + read('assets/licenses.js')).matchAll(/['"](termLicenses\w+)['"]/g)];
  assert.deepEqual(keys.map(([, key]) => key).sort(), [
    'termLicensesGrapheme', 'termLicensesPty', 'termLicensesRendering',
    'termLicensesSearch', 'termLicensesTitle', 'termLicensesWidth'
  ]);
  for (const lang of ['en', 'zh', 'ja', 'ko', 'fr', 'de']) {
    runInNewContext(read('locales/' + lang + '.js'), {locales});
    for (const [,key] of keys) assert.ok(locales[lang][key], lang + ' ' + key);
  }
});

test('both catalogs share the localized acknowledgment and keep per-project reading', () => {
  const reader = read('assets/licenses.js');
  const locales = {};
  for (const lang of ['en', 'zh', 'ja', 'ko', 'fr', 'de']) {
    runInNewContext(read('locales/' + lang + '.js'), {locales});
    assert.ok(locales[lang].licensesThanks, lang);
    assert.doesNotMatch(locales[lang].licensesThanks, /nGit|GitUI|nTerm/);
  }
  assert.equal(locales.zh.licensesThanks, '感谢以下开源项目的维护者和贡献者。');
  for (const html of [page, read('ngit/licenses/index.html')]) {
    assert.ok(html.includes('data-i18n="licensesThanks">' + locales.en.licensesThanks + '</p>'));
    assert.doesNotMatch(html, /id="download|[Ll]icensesDownload/);
    assert.match(html, /<details>/);
    assert.match(html, /data-aria="licensesFile"/);
    assert.match(html, /data-message="licensesSource"/);
    assert.match(html, /<pre\b/);
  }
  assert.doesNotMatch(reader, /#download|\.download\b|createObjectURL/);
});
