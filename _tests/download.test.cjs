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

test('nGit links directly to GitHub Releases without pinning or hosting an installer', () => {
  const gitHtml = readFileSync('ngit/index.html', 'utf8');
  const gitReleases = 'https://github.com/NuonStudio/GitUI/releases';
  const buttons = [...gitHtml.matchAll(/<a [^>]*class="primary"[^>]*>/g)].map(m => m[0]);
  assert.equal(buttons.length, 2);
  const guide = gitHtml.match(/<p data-i18n="gitOpenHelp">.*?(<a [^>]*>)/)[1];
  for (const link of [...buttons, guide]) {
    assert.ok(link.includes('href="' + gitReleases + '"'));
    assert.doesNotMatch(link, /\bdownload\b|data-release/);
  }
  assert.doesNotMatch(gitHtml, /download\.js|download-status|api\.github\.com|data-release|data-installer|data-bytes|download-(tag|hash)|releases\/download/);
  assert.doesNotMatch(gitHtml, /v\d+\.\d+\.\d+|\d+(\.\d+)? MB|[0-9a-f]{64}|\.dmg|shasum|Verify SHA-256/i);
  const packages = readdirSync('ngit', {recursive: true}).filter(file => /\.(dmg|pkg|zip|sha256)$/i.test(file));
  assert.deepEqual(packages, []);
});

test('nGit reserves the actual Finder screenshot dimensions and keeps trial and licensing', () => {
  const gitHtml = readFileSync('ngit/index.html', 'utf8');
  const gitReleases = 'https://github.com/NuonStudio/GitUI/releases';
  const png = readFileSync('ngit/installer.png');
  const image = gitHtml.match(/<img src="\.\/installer\.png[^"]*"[^>]*>/)[0];
  assert.equal(Number(image.match(/width="(\d+)"/)[1]), png.readUInt32BE(16));
  assert.equal(Number(image.match(/height="(\d+)"/)[1]), png.readUInt32BE(20));

  const actions = gitHtml.match(/<div class="actions">([\s\S]*?)<\/div>/)[1];
  assert.ok(actions.includes('href="' + gitReleases + '"'));
  for (const id of ['install', 'license', 'performance']) {
    assert.ok(actions.includes('href="#' + id + '"'), id);
    assert.ok(gitHtml.includes('id="' + id + '"'), id);
  }
  assert.ok(gitHtml.includes('id="pro"'));
  assert.ok(gitHtml.includes('data-store="mbd"'));
  assert.ok(gitHtml.includes('data-store="international"'));
  assert.ok(gitHtml.includes('data-i18n="trialNote"'));
  assert.match(gitHtml, /id="install"[^>]*>[\s\S]*?data-i18n="gitDragHelp"/);
});

test('legacy /gitui/ URLs redirect to /ngit/ preserving language and fragment online and offline', () => {
  const legacy = readFileSync('gitui/index.html', 'utf8');
  const script = legacy.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const base of ['https://site.test/', 'file:///preview/']) {
    for (const suffix of ['', '#pro', '?lang=zh#license']) {
      const url = new URL('gitui/index.html' + suffix, base);
      let destination;
      url.replace = path => { destination = new URL(path, url).href; };
      runInNewContext(script, {location: url});
      const page = base.startsWith('file:') ? 'index.html' : '';
      assert.equal(destination, base + 'ngit/' + page + url.search + url.hash);
    }
  }
});

test('all nGit translations keep the release link and first launch guidance', () => {
  const gitHtml = readFileSync('ngit/index.html', 'utf8');
  const enLocales = {};
  runInNewContext(readFileSync('locales/en.js', 'utf8'), {locales: enLocales});
  assert.equal(enLocales.en.downloadPending, undefined);
  assert.equal(enLocales.en.downloadError, undefined);

  for (const [, lang] of gitHtml.matchAll(/<option value="([a-z]+)"/g)) {
    const locales = {};
    if (lang !== 'en') runInNewContext(readFileSync('locales/' + lang + '.js', 'utf8'), {locales});
    const phrase = (key, tag = 'span') => lang === 'en'
      ? gitHtml.match(new RegExp('data-i18n="' + key + '">(.*?)</' + tag + '>'))[1]
      : locales[lang][key];
    assert.ok(phrase('gitGuide')?.trim(), lang);
    assert.match(phrase('gitInstall', 'h2'), /nGit/, lang);
    assert.ok(phrase('gitOpenDMG', 'h3')?.trim(), lang);
    assert.match(phrase('gitOpenHelp', 'p'), /<a\b[^>]*>GitHub Releases<\/a>/, lang);
    assert.ok(phrase('gitDrag', 'h3')?.trim(), lang);
    assert.match(phrase('gitDragHelp', 'p'), /nGit/, lang);
    assert.ok(phrase('gitFirst', 'h3')?.trim(), lang);
    assert.match(phrase('gitFirstHelp', 'p'), /nGit/, lang);
    assert.ok(phrase('gitApple')?.trim(), lang);
    for (const key of ['downloadPending', 'downloadError']) {
      assert.equal(locales[lang]?.[key], undefined, lang);
    }
  }
});
