// Run with node --test _tests/nuon-dev-features.test.cjs from the site root.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const html = readFileSync('nuon/index.html', 'utf8');
const homeHtml = readFileSync('index.html', 'utf8');
const languages = ['zh', 'ja', 'ko', 'de', 'fr'];

function loadLocale(lang) {
  const ctx = {locales: {}};
  runInNewContext(readFileSync(`locales/${lang}.js`, 'utf8'), ctx);
  return ctx.locales[lang];
}

test('Nuon developer experience section covers inspector, hot reload, AI/MCP, profiling, high-DPI DevTools preview and nTrace in every locale', () => {
  const htmlKeys = [
    'inspectorTitle',
    'inspector',
    'aiTitle',
    'aiIntro',
    'profilingTitle',
    'profilingIntro',
    'simOverline',
    'simTitle',
    'simHint',
    'simTempDown',
    'simTempUp',
    'simHeater',
    'simPulse',
    'simOverlayLabel',
    'simBoundsOverlay',
    'simOverdrawOverlay',
    'simOverdrawHint',
    'simStatState',
    'simStatNode',
    'simStatOverdraw',
    'simStatBurst',
    'simNote',
    'ntraceOverline',
    'ntraceTitle',
    'ntraceIntro',
    'ntraceInputsLabel',
    'ntraceInputs',
    'ntraceBudgetsLabel',
    'ntraceBudgets',
    'ntraceReportsLabel',
    'ntraceReports',
  ];
  for (const key of htmlKeys) {
    assert.ok(
      html.includes(`data-i18n="${key}"`),
      `nuon/index.html is missing data-i18n="${key}"`,
    );
  }
  assert.match(html, /Figma MCP/);
  assert.match(html, /Nuon MCP/);
  assert.match(html, /Perfetto/);
  assert.match(html, /id="profiler-lab"/);
  assert.match(html, /id="ntrace"/);
  const overlays = [...html.matchAll(/data-sim-overlay="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(overlays.sort(), ['bounds', 'overdraw']);

  const enDict = loadLocale('en');
  for (const key of ['simIdleReadout', 'simActiveReadout', 'simFramesUnit', 'simZeroWakeups']) {
    assert.equal(typeof enDict[key], 'string', `en.js missing key "${key}"`);
  }

  const allLocaleKeys = [
    ...htmlKeys,
    'simIdleReadout',
    'simActiveReadout',
    'simFramesUnit',
    'simZeroWakeups',
    'homeTermTitle',
    'homeTermIntro',
    'termLink',
    'homeTermOpen',
    'homeTermHtop',
    'homeTermScroll',
    'homeTermSize',
  ];
  for (const lang of languages) {
    const dict = loadLocale(lang);
    for (const key of allLocaleKeys) {
      assert.equal(typeof dict[key], 'string', `${lang}.js missing key "${key}"`);
      assert.ok(dict[key].trim().length > 0, `${lang}.js empty key "${key}"`);
    }
    const anchorCount = (dict.aiIntro.match(/<a>/g) || []).length;
    assert.equal(anchorCount, 1, `${lang}.js aiIntro must have exactly one <a> placeholder for Figma MCP`);
    assert.ok(dict.aiIntro.includes('Nuon MCP'), `${lang}.js aiIntro must mention Nuon MCP`);
    assert.ok(dict.profilingIntro.includes('Perfetto'), `${lang}.js profilingIntro must mention Perfetto`);
    assert.ok(dict.profilingIntro.includes('nTrace'), `${lang}.js profilingIntro must mention nTrace`);
    assert.ok(dict.ntraceIntro.includes('nTrace'), `${lang}.js ntraceIntro must mention nTrace`);
  }
  assert.ok(homeHtml.includes('id="nterm"'), 'homepage should feature nTerm');
});

test('site root provides factual llms.txt covering Nuon, Nuon MCP, nTrace, GitUI and nTerm', () => {
  const llms = readFileSync('llms.txt', 'utf8');
  const summary = homeHtml.match(/<meta property="og:description" content="([^"]+)"/)?.[1];
  assert.ok(summary?.includes('nTerm'));
  assert.doesNotMatch(summary, /\b0\s*%\s*(idle\s*)?CPU/i);
  for (const required of [
    '# NuonStudio',
    'Nuon Engine',
    'Nuon MCP',
    'nTrace',
    'GitUI',
    'nTerm',
    '6.96×',
    '0.1 ms',
    'nuonstudio.github.io',
  ]) {
    assert.ok(llms.includes(required), `llms.txt missing "${required}"`);
  }
});

test('all HTML pages use consistent cache-busting versions and complete locale key parity', () => {
  const htmlFiles = [
    'index.html',
    'nuon/index.html',
    'nuon/m5stack/index.html',
    'nterm/index.html',
    'nterm/licenses/index.html',
    'gitui/index.html',
    'gitui/licenses/index.html',
    'support/index.html',
  ];
  const versions = {};
  for (const file of htmlFiles) {
    const content = readFileSync(file, 'utf8');
    for (const [, raw] of content.matchAll(/(?:src|href)="([^"]+\?v=\d+)"/g)) {
      const [assetPath, query] = raw.split('?');
      const norm = path.posix.normalize(path.posix.join(path.posix.dirname(file), assetPath));
      (versions[norm] ||= new Set()).add(query);
    }
  }
  for (const [asset, set] of Object.entries(versions)) {
    assert.equal(set.size, 1, `Asset "${asset}" has mismatched ?v= queries: ${[...set].join(', ')}`);
  }

  const zhKeys = Object.keys(loadLocale('zh')).sort();
  for (const lang of ['ja', 'ko', 'de', 'fr']) {
    const keys = Object.keys(loadLocale(lang)).sort();
    assert.deepEqual(keys, zhKeys, `${lang}.js keys differ from zh.js`);
  }
});
