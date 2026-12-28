// Run with node --test _tests/download.test.cjs from the site root.
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const html = readFileSync('nterm/index.html', 'utf8');
const releases = 'https://github.com/NuonStudio/nTerm/releases';

test('nTerm links to GitHub Releases without pinning or hosting an installer', () => {
  const button = html.match(/<a [^>]*class="primary"[^>]*>/)[0];
  const guide = html.match(/<p data-i18n="termOpenHelp">.*?(<a [^>]*>)/)[1];
  for (const link of [button, guide]) {
    assert.ok(link.includes('href="' + releases + '"'));
    assert.doesNotMatch(link, /\bdownload\b|data-release/);
  }
  assert.doesNotMatch(html, /download\.js|api\.github\.com|data-installer|data-bytes|download-(tag|hash)|releases\/download/);
  // The interactive terminal contains a sample Cargo build with its own version.
  const releaseCopy = html.replace(/<figure class="terminal">[\s\S]*?<\/figure>/, '');
  assert.doesNotMatch(releaseCopy, /v\d+\.\d+\.\d+|\d+(\.\d+)? MB|[0-9a-f]{64}|\.dmg|shasum|Verify SHA-256/i);
  const packages = readdirSync('nterm', {recursive: true}).filter(file => /\.(dmg|pkg|zip|sha256)$/i.test(file));
  assert.deepEqual(packages, []);
});

test('the product page reserves the actual Finder screenshot dimensions', () => {
  const png = readFileSync('nterm/download/installer.png');
  const image = html.match(/<img src="\.\/download\/installer\.png[^"]*"[^>]*>/)[0];
  // The PNG header stores the pixel width and height in the first IHDR chunk.
  assert.equal(Number(image.match(/width="(\d+)"/)[1]), png.readUInt32BE(16));
  assert.equal(Number(image.match(/height="(\d+)"/)[1]), png.readUInt32BE(20));
});

test('nTerm keeps the download, guide and comparison on the product page', () => {
  const actions = html.match(/<div class="actions" id="download">([\s\S]*?)<\/div>/)[1];
  assert.doesNotMatch(html, /href="\.\/download\/"/);
  assert.ok(actions.includes('href="' + releases + '"'));
  for (const id of ['install', 'performance']) {
    assert.ok(actions.includes('href="#' + id + '"'));
    assert.ok(html.includes('id="' + id + '"'));
  }
  assert.match(html, /id="install"[^>]*>[\s\S]*?data-i18n="termDragHelp"/);
});

test('old download URLs preserve language and section online and offline', () => {
  const old = readFileSync('nterm/download/index.html', 'utf8');
  const script = old.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const base of ['https://site.test/nterm/', 'file:///preview/nterm/']) {
    for (const suffix of ['', '?lang=zh', '?lang=fr#install']) {
      const url = new URL('download/index.html' + suffix, base);
      let destination;
      url.replace = path => { destination = new URL(path, url).href; };
      runInNewContext(script, {location: url});
      const page = base.startsWith('file:') ? 'index.html' : '';
      assert.equal(destination, base + page + url.search + (url.hash || '#download'));
    }
  }
  assert.ok(old.includes('href="../index.html#download"'));
});

test('all nTerm translations keep the release link and first launch guidance', () => {
  assert.doesNotMatch(html, /termDistribution|Mac App Store|termCheck|termHashHelp/);
  for (const [, lang] of html.matchAll(/<option value="([a-z]+)"/g)) {
    const locales = {};
    if (lang !== 'en') runInNewContext(readFileSync('locales/' + lang + '.js', 'utf8'), {locales});
    const phrase = (key, tag = 'span') => lang === 'en'
      ? html.match(new RegExp('data-i18n="' + key + '">(.*?)</' + tag + '>'))[1]
      : locales[lang][key];
    assert.match(phrase('termReleases'), /GitHub/, lang);
    assert.match(phrase('termRequirements', 'small'), /Apple/, lang);
    assert.ok(phrase('termGuide')?.trim(), lang);
    assert.match(phrase('termOpenHelp', 'p'), /<a\b[^>]*>GitHub Releases<\/a>/, lang);
    assert.match(phrase('termFirstHelp', 'p'), /nTerm/, lang);
    for (const key of ['termDistribution', 'termCheck', 'termHashHelp', 'downloadMismatch']) {
      assert.equal(locales[lang]?.[key], undefined, lang);
    }
  }
});

test('GitUI still checks for a published Mac installer before opening its release list', async () => {
  const script = readFileSync('download.js', 'utf8');
  const gitui = 'https://github.com/NuonStudio/GitUI/releases';
  let handler, endpoint, navigation, result;
  const button = Object.assign(new URL(gitui), {
    addEventListener(_, listener) { handler = listener; }, setAttribute() {}, removeAttribute() {}
  });
  const status = {dataset: {}, focus() {}, getBoundingClientRect: () => ({top: 0, bottom: 20})};
  runInNewContext(script, {
    document: {querySelectorAll: () => [button], querySelector: () => status},
    messages: {}, innerHeight: 900, location: {assign(url) { navigation = url; }},
    AbortController, setTimeout, clearTimeout,
    fetch: async url => {
      endpoint = url;
      return result ? {ok: true, json: async () => result} : {ok: false, status: 404};
    }
  });
  assert.equal(endpoint, undefined);
  const release = {draft: false, prerelease: false, assets: [{name: 'GitUI-macOS.zip'}]};
  for (result of [null, [], [{...release, draft: true}], [{...release, prerelease: true}],
    [{...release, assets: [{name: 'checksums.txt'}]}]]) {
    await handler({preventDefault() {}});
    assert.equal(navigation, undefined);
    assert.equal(status.dataset.message, 'downloadPending');
  }
  result = [release];
  await handler({preventDefault() {}});
  assert.equal(endpoint, 'https://api.github.com/repos/NuonStudio/GitUI/releases');
  assert.equal(navigation, gitui);
});
