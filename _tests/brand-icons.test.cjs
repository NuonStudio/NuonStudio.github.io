const assert = require('node:assert/strict');
const {existsSync, readFileSync} = require('node:fs');
const {dirname, join} = require('node:path');
const {test} = require('node:test');

const studio = 'nuonstudio.svg';
const engine = 'nuon-icon.svg';
const pages = {
  'index.html': studio,
  'support/index.html': studio,
  'nuon/index.html': engine,
  'nuon/m5stack/index.html': engine,
  'ngit/index.html': 'ngit.svg',
  'ngit/licenses/index.html': 'ngit.svg',
  'ngit/terms/index.html': 'ngit.svg',
  'ngit/privacy/index.html': 'ngit.svg',
  'ngit/refunds/index.html': 'ngit.svg',
  'nterm/index.html': 'nterm.svg',
  'nterm/licenses/index.html': 'nterm.svg',
};

function checkAsset(page, src, name) {
  assert.ok(src, `Missing ${name} in ${page}`);
  const file = join(dirname(page), src.split('?')[0]);
  assert.equal(file, join('assets', name), page);
  assert.ok(existsSync(file), file);
}

test('both READMEs use the transparent, two-tone vector mark', () => {
  const svg = readFileSync(join('assets', studio), 'utf8');
  assert.equal(svg.match(/<path\b/g)?.length, 2);
  assert.doesNotMatch(svg, /<(?:image|rect)\b/);
  for (const page of ['README.md', 'README.zh-CN.md']) {
    checkAsset(page, readFileSync(page, 'utf8').match(/<img [^>]*src="([^"]+)"/)?.[1], studio);
  }
});

test('each page pairs the studio navigation mark with its own favicon', () => {
  for (const [page, icon] of Object.entries(pages)) {
    const html = readFileSync(page, 'utf8');
    checkAsset(page, html.match(/class="brand"[^>]*>\s*<img [^>]*src="([^"]+)"/)?.[1], studio);
    const favicon = html.match(/<link rel="icon"[^>]*>/)?.[0] || '';
    checkAsset(page, favicon.match(/href="([^"]+)"/)?.[1], icon);
    assert.match(favicon, /type="image\/svg\+xml"/, page);
  }
});

test('the studio animation uses the navigation artwork and all engine stacks use the dark icon', () => {
  const home = readFileSync('index.html', 'utf8');
  checkAsset('index.html', home.match(/<image [^>]*href="([^"]+)"/)?.[1], studio);
  for (const page of ['index.html', 'nuon/index.html', 'ngit/licenses/index.html', 'nterm/licenses/index.html']) {
    const html = readFileSync(page, 'utf8');
    checkAsset(page, html.match(/class="lid"[^>]*>\s*<img [^>]*src="([^"]+)"/)?.[1], engine);
  }
});
