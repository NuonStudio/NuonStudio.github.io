// Run with node --test _tests/nuon-dev-features.test.cjs from the site root.
const assert = require('node:assert/strict');
const {readdirSync, readFileSync} = require('node:fs');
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

test('the homepage names both desktop and embedded frameworks in every language', () => {
  const section = homeHtml.match(/<section [^>]*aria-labelledby="why">.*?<\/section>/s)[0];
  const keys = [...section.matchAll(/data-i18n="([^"]+)"/g)].map(match => match[1]);
  for (const lang of ['en', ...languages]) {
    let copy = section;
    if (lang !== 'en') {
      const dict = loadLocale(lang);
      for (const key of keys) assert.ok(dict[key]?.trim(), lang + ' ' + key);
      copy = keys.map(key => dict[key]).join(' ');
    }
    assert.match(copy, /GPUI.*CPUI.*Qt.*LVGL.*Slint/s, lang);
    assert.doesNotMatch(copy, /Electron|Tauri/, lang);
  }
});

test('Nuon previews ship without WebAssembly, Rust sources or source maps', () => {
  const files = readdirSync('nuon', {recursive: true});
  assert.deepEqual(files.filter(file => /\.(wasm|wat|rs|map)(\.(br|gz))?$/i.test(file)), []);
  for (const file of files.filter(file => /\.(html|m?js|css)$/.test(file))) {
    const source = readFileSync(path.join('nuon', file), 'utf8');
    assert.doesNotMatch(source, /\bWebAssembly\b|\.wasm\b|application\/wasm|AGFzbQEAAA|sourceMappingURL\s*=/, file);
  }
});

test('the DevTools dial uses the M5 temperature colors in order', () => {
  const control = readFileSync('nuon/m5stack/control.js', 'utf8');
  const preview = readFileSync('nuon/profiling-demo.js', 'utf8');
  const scale = control.match(/<linearGradient id="m5-scale".*?<\/linearGradient>/s)[0];
  const colors = [...scale.matchAll(/stop-color="([^"]+)"/g)].map(m => m[1]);
  assert.equal(colors.length, 4);
  const stops = [...preview.matchAll(/\.addColorStop\([^,]+,\s*['"](#[\da-f]{6})['"]\)/gi)];
  assert.deepEqual(stops.map(m => m[1]).filter(color => colors.includes(color)), colors);
});

test('the shared switch example keeps the Text arguments on one line', () => {
  const comparison = readFileSync('nuon/code-comparison.js', 'utf8');
  const lines = [...comparison.matchAll(/<span>(.*?)<\/span>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
  assert.ok(lines.includes('Text(if on { "ON" } else { "OFF" }, max_bytes: 3)'));
});

test('site root provides factual llms.txt covering Nuon, Nuon MCP, nTrace, nGit and nTerm', () => {
  const llms = readFileSync('llms.txt', 'utf8');
  const summary = homeHtml.match(/<meta property="og:description" content="([^"]+)"/)?.[1];
  assert.ok(summary?.includes('nTerm'));
  assert.doesNotMatch(summary, /\b0\s*%\s*(idle\s*)?CPU/i);
  for (const required of [
    '# NuonStudio',
    'Nuon Engine',
    'Nuon MCP',
    'nTrace',
    'nGit',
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
    'ngit/index.html',
    'ngit/licenses/index.html',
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
