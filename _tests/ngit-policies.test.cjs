const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {readFileSync, readdirSync, rmSync, existsSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const read = path => readFileSync(path, 'utf8');
const paths = ['terms', 'privacy', 'refunds'];
const pricing = read('ngit/index.html');
const pages = paths.map(name => read('ngit/' + name + '/index.html'));
const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]));

test('visitors can reach nGit pricing and all policies without scripts from every main page', () => {
  for (const url of urls) {
    const html = read('.' + url.pathname + 'index.html');
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
    const destinations = [...footer.matchAll(/href="([^"]+)"/g)].map(m => new URL(m[1], url).href);
    for (const path of ['#license', ...paths.map(name => name + '/')]) {
      assert.ok(destinations.includes(url.origin + '/ngit/' + path), url.pathname + ' ' + path);
    }
    assert.ok(destinations.includes('mailto:nuonstudio.dev@gmail.com'));
  }
  const offer = pricing.match(/class="points license-offer">([\s\S]*?)<\/section>/)[1];
  assert.match(offer, /US\$19\.99/);
  assert.match(offer, /CN¥99/);
  assert.match(offer, /Tax included/);
  assert.match(offer, /Pay once · 3 devices · Free updates for life/);
  assert.match(offer, /<p class="delivery" data-i18n="keyDelivery">[^<]*Dodo Payments[^<]*Manage license/);
  for (const name of paths) assert.ok(offer.includes('href="./' + name + '/"'));
  assert.match(pages[0], /14-day trial/);
  assert.match(pages[1], /device identifier/);
  assert.match(pages[2], /within 7 days of purchase/);
  assert.match(pages[2], /original payment method/);
});

test('localized policies keep the same destinations, refund window and delivery channel', () => {
  const locales = {};
  for (const [, lang] of pricing.matchAll(/<option value="([a-z]+)"/g)) {
    if (lang === 'en') continue;
    runInNewContext(read('locales/' + lang + '.js'), {locales});
    const copy = locales[lang];
    for (const page of [pricing, ...pages]) {
      for (const [, tag, key, body] of page.matchAll(/<(\w+)[^>]*data-i18n="([^"]+)"[^>]*>(.*?)<\/\1>/g)) {
        assert.ok(copy[key]?.trim(), lang + ' ' + key);
        if (tag === 'p') {
          assert.equal((copy[key].match(/<a>/g) || []).length, (body.match(/<a href=/g) || []).length, lang + ' ' + key);
          assert.doesNotMatch(copy[key], /href=/);
          if (body.includes('>nuonstudio.dev@gmail.com<')) assert.match(copy[key], /<a>nuonstudio\.dev@gmail\.com<\/a>/);
        }
      }
    }
    assert.match(copy.refundsWhen, /7/);
    assert.match(copy.termsFree, /14/);
    assert.match(copy.keyDelivery, /Dodo Payments/);
    assert.match(copy.gitRequirements, /macOS 12/);
  }
});

test('Pages export keeps site links on its own host and excludes repository files', t => {
  const dir = execFileSync(process.execPath, ['_scripts/build-pages.mjs', 'studio-example.pages.dev'], {encoding: 'utf8'}).trim();
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  const files = readdirSync(dir, {recursive: true, withFileTypes: true}).filter(f => f.isFile());
  for (const f of files) {
    assert.doesNotMatch(f.name, /^[_\.]|\.md$|\.(?:zip|dmg|pkg|cjs|mjs)$/i);
    if (/\.(html|txt|xml)$/.test(f.name)) assert.doesNotMatch(read(join(f.parentPath, f.name)), /nuonstudio\.github\.io/);
  }
  for (const url of urls) {
    const html = read(join(dir, url.pathname, 'index.html'));
    const address = 'https://studio-example.pages.dev' + url.pathname;
    assert.ok(html.includes('rel="canonical" href="' + address + '"'));
    assert.ok(read(join(dir, 'sitemap.xml')).includes('<loc>' + address + '</loc>'));
    for (const [, link] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
      const target = new URL(link, address);
      if (target.host !== 'studio-example.pages.dev') continue;
      assert.ok(existsSync(join(dir, target.pathname, target.pathname.endsWith('/') ? 'index.html' : '')), link);
    }
  }
  assert.match(read(join(dir, 'ngit/index.html')), /https:\/\/github.com\/NuonStudio\/nGit\/releases/);
  for (const path of ['404.html', 'gitui/licenses/index.html', 'nterm/download/index.html', 'locales/zh.js']) {
    assert.ok(existsSync(join(dir, path)), path);
  }
});
