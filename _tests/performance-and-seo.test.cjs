// Run with node --test _tests/performance-and-seo.test.cjs from the site root.
const assert = require('node:assert/strict');
const { existsSync, readFileSync, statSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const pages = [
  'index.html',
  'nuon/index.html',
  'nuon/m5stack/index.html',
  'ngit/index.html',
  'ngit/licenses/index.html',
  'ngit/terms/index.html',
  'ngit/privacy/index.html',
  'ngit/refunds/index.html',
  'nterm/index.html',
  'nterm/licenses/index.html',
  'support/index.html',
];

test('non-English locale scripts load with high fetch priority', () => {
  const script = readFileSync('preferences.js', 'utf8');
  let dictionary;
  const root = { dataset: {}, style: {} };
  const window = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: false }) });
  const document = Object.assign(new EventTarget(), {
    documentElement: root,
    currentScript: { src: 'https://site.test/preferences.js?v=63' },
    createElement: () => ({}),
    head: { append(node) { dictionary = node; } },
  });
  runInNewContext(script, {
    window, document, navigator: { language: 'zh-CN' }, location: { search: '' },
    URL, URLSearchParams, sessionStorage: { getItem: () => null },
    setTimeout: () => 1, clearTimeout: () => {},
  });
  assert.equal(dictionary.fetchPriority, 'high');
  assert.equal(dictionary.src.pathname, '/locales/zh.js');
});

test('Nuon engine page defers hidden desktop demo and lazy-loads hidden watch image', () => {
  const nuon = readFileSync('nuon/index.html', 'utf8');
  assert.doesNotMatch(nuon, /<link[^>]+ngit\/demo\.css/);
  assert.doesNotMatch(nuon, /<script[^>]+ngit\/demo\.js/);
  assert.match(nuon, /id="desktop"[^>]*data-demo-css="\.\.\/ngit\/demo\.css\?v=\d+"[^>]*data-demo-js="\.\.\/ngit\/demo\.js\?v=\d+"/);
  assert.match(nuon, /src="\.\.\/assets\/nuon-watch\.webp"[^>]*loading="lazy"/);
  const cssLinks = nuon.match(/<link rel="stylesheet"/g) || [];
  assert.ok(cssLinks.length <= 4, `Expected <= 4 stylesheets on nuon/index.html, got ${cssLinks.length}`);
});

test('installer screenshots provide lightweight WebP sources alongside PNG fallbacks', () => {
  for (const [page, webp, png] of [
    ['ngit/index.html', 'ngit/installer.webp', 'ngit/installer.png'],
    ['nterm/index.html', 'nterm/download/installer.webp', 'nterm/download/installer.png'],
  ]) {
    const html = readFileSync(page, 'utf8');
    assert.match(html, /<picture>[\s\S]*?<source[^>]+type="image\/webp"[\s\S]*?<img[^>]+loading="lazy"/, page);
    assert.ok(existsSync(webp), webp);
    assert.ok(statSync(webp).size < statSync(png).size * 0.15, `${webp} should be < 15% of PNG size`);
  }
});

test('all main pages provide OG image, touch icon, skip link, and valid JSON-LD when present', () => {
  assert.ok(existsSync('assets/og-studio.png'));
  assert.ok(existsSync('assets/apple-touch-icon.png'));
  assert.ok(existsSync('robots.txt'));
  assert.ok(existsSync('sitemap.xml'));
  assert.ok(existsSync('404.html'));
  JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));

  const sitemap = readFileSync('sitemap.xml', 'utf8');
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    assert.match(html, /property="og:image" content="https:\/\/nuonstudio\.github\.io\/assets\/og-studio\.png"/, file);
    assert.match(html, /name="twitter:card" content="summary_large_image"/, file);
    assert.match(html, /rel="apple-touch-icon"/, file);
    assert.match(html, /name="theme-color"/, file);
    assert.match(html, /class="skip-link" href="#main"/, file);
    assert.match(html, /<main\b[^>]*id="main"/, file);

    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical && sitemap.includes(`<loc>${canonical}</loc>`), `sitemap missing ${canonical}`);

    for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const parsed = JSON.parse(block);
      assert.equal(parsed['@context'], 'https://schema.org', file);
    }
  }
});

test('M5Stack external reference links open safely in a new tab', () => {
  const m5 = readFileSync('nuon/m5stack/index.html', 'utf8');
  for (const match of m5.matchAll(/<a\b[^>]*href="https?:\/\/[^"]+"[^>]*>/g)) {
    const tag = match[0];
    assert.match(tag, /target="_blank"/, tag);
    assert.match(tag, /rel="noopener/, tag);
  }
});
