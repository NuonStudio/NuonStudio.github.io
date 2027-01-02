const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {existsSync, readFileSync, readdirSync, rmSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const read = path => readFileSync(path, 'utf8');
const main = 'https://nuonstudio.pages.dev';
const pages = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]));
const aliases = new Map([
  ['/gitui/', '/ngit/'],
  ['/gitui/licenses/', '/ngit/licenses/'],
  ['/nterm/download/', '/nterm/#download'],
]);

test('the default Pages upload contains the complete main site and no GitHub redirect templates', t => {
  const dir = execFileSync(process.execPath, ['_scripts/build-pages.mjs'], {encoding: 'utf8'}).trim();
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  for (const name of ['legacy.html', '_config.yml', '_layouts', '_site']) {
    assert.ok(!existsSync(join(dir, name)), name);
  }
  for (const name of readdirSync(dir, {recursive: true})) {
    if (/\.(html|xml|txt|js|webmanifest)$/.test(name)) {
      assert.doesNotMatch(read(join(dir, name)), /nuonstudio\.github\.io/i, name);
    }
  }
  assert.ok(read(join(dir, 'robots.txt')).includes('Sitemap: ' + main + '/sitemap.xml'));
  for (const url of pages) {
    assert.equal(url.origin, main);
    const html = read(join(dir, url.pathname, 'index.html'));
    assert.ok(html.includes('rel="canonical" href="' + url.href + '"'), url.pathname);
    assert.ok(html.includes('property="og:url" content="' + url.href + '"'), url.pathname);
    assert.match(html, /<main\b/);
  }
});

test('GitHub Pages has a redirect for each main page, old bookmark and the 404 fallback', () => {
  const routes = [...read('legacy.html').matchAll(/^  - (\/\S+)$/gm)].map(m => m[1]);
  assert.match(read('legacy.html'), /^permalink: \/$/m);
  assert.deepEqual(['/', ...routes].sort(), [...pages.map(u => u.pathname), ...aliases.keys(), '/404.html'].sort());
});

const built = process.env.GITHUB_PAGES_DIR;
test('GitHub Pages keeps every linked nTerm CSV available for direct download', () => {
  const links = [...read('nterm/index.html').matchAll(/href="\.\/([^"/]+\.csv)"\s+download\b/g)];
  assert.ok(links.length > 0);
  const config = read('_config.yml').split(/\r?\n/);
  for (const [, file] of links) {
    assert.ok(config.includes('  - ' + file), file);
    if (built) assert.equal(read(join(built, 'nterm', file)), read(join('nterm', file)), file);
  }
});

if (built) test('Jekyll output forwards paths, languages and fragments to a fixed origin', () => {
  const routes = new Map([...pages.map(u => [u.pathname, u.pathname]), ...aliases]);
  for (const [path, to] of routes) {
    const html = read(join(built, path, 'index.html'));
    const url = new URL(to, main);
    assert.ok(html.includes('rel="canonical" href="' + main + url.pathname + '"'), path);
    assert.ok(html.includes('http-equiv="refresh" content="0; url=' + url.href + '"'), path);
    assert.ok(html.includes('href="' + url.href + '"'), path);
    assert.doesNotMatch(html, /<main\b|checkout\.js|<script src=/);
    for (const suffix of ['', '?lang=zh', '?lang=fr&ref=a%2Bb#install', '#pro']) {
      const location = new URL('https://nuonstudio.github.io' + path + suffix);
      check(html, location, main + url.pathname + location.search + (location.hash || url.hash));
    }
  }
  const fallback = read(join(built, '404.html'));
  for (const path of ['/new/page/?lang=zh#details', '//other.example/?next=https://other.example/']) {
    check(fallback, new URL('https://nuonstudio.github.io' + path), main + path);
  }
  assert.equal(read(join(built, 'robots.txt')), read('robots.txt'));

  function check(html, location, expected) {
    const targets = [];
    location.replace = href => targets.push(href);
    runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], {location, URL});
    assert.deepEqual(targets, [expected]);
  }
});
