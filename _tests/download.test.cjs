// Run with node --test _tests/download.test.cjs from the site root.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const html = readFileSync('nterm/download/index.html', 'utf8');
test('the installer page links directly to GitHub Releases', () => {
  assert.match(html, /href="https:\/\/github.com\/NuonStudio\/nTerm\/releases"/);
  assert.doesNotMatch(html, /data-installer|data-bytes|download-hash|download-tag|[0-9a-f]{64}/);
  assert.match(html, /data-i18n="termHashHelp">[^<]*GitHub Releases/);
});

test('the download page reserves the actual Finder screenshot dimensions', () => {
  const png = readFileSync('nterm/download/installer.png');
  const image = html.match(/<img src="\.\/installer\.png[^"]*"[^>]*>/)[0];
  // The PNG header stores the pixel width and height in the first IHDR chunk.
  assert.equal(Number(image.match(/width="(\d+)"/)[1]), png.readUInt32BE(16));
  assert.equal(Number(image.match(/height="(\d+)"/)[1]), png.readUInt32BE(20));
});

test('the installer links to its guide and shows file details before expanding verification', () => {
  const guide = html.match(/<a href="#([^"]+)"[^>]*><span data-i18n="termGuide">/)[1];
  assert.ok(html.includes('id="' + guide + '"'));
  const summary = html.match(/<summary>([\s\S]*?)<\/summary>/)[1];
  assert.ok(summary.includes('DMG · arm64'));
  assert.match(summary, /data-i18n="termCheck"/);
});

test('nTerm keeps verification and first launch guidance without a store notice', () => {
  assert.doesNotMatch(html, /termDistribution|Mac App Store/);
  for (const [, lang] of html.matchAll(/<option value="([a-z]+)"/g)) {
    const locales = {};
    if (lang !== 'en') runInNewContext(readFileSync('locales/' + lang + '.js', 'utf8'), {locales});
    assert.equal(locales[lang]?.termDistribution, undefined, lang);
    const phrase = key => lang === 'en'
      ? html.match(new RegExp('data-i18n="' + key + '">([^<]+)'))[1]
      : locales[lang][key];
    assert.ok(phrase('termGuide')?.trim(), lang);
    assert.match(phrase('termOpenHelp'), /SHA-256/, lang);
    assert.match(phrase('termFirstHelp'), /nTerm/, lang);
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
