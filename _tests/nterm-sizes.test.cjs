const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const html = readFileSync('nterm/index.html', 'utf8');

test('nTerm compares both file sizes using unrounded byte counts', () => {
  assert.match(html, /href="\.\/sizes\.csv" download/);
  const [header, ...rows] = readFileSync('nterm/sizes.csv', 'utf8').trim().split('\n');
  const fields = header.split(',');
  assert.deepEqual(fields, ['app', 'version', 'format', 'download_bytes', 'app_bytes']);
  const apps = rows.map(line => {
    const values = line.split(',');
    return Object.fromEntries(fields.map((field, index) => [field, values[index]]));
  });
  assert.deepEqual(apps.map(app => app.app), ['nTerm', 'iTerm2']);
  for (const [label, key] of [['termDownloadSize', 'download_bytes'], ['termAppSize', 'app_bytes']]) {
    const row = html.split('data-i18n="' + label + '"')[1].split('</tr>')[0];
    const sizes = apps.map(app => Number(app[key]));
    assert.ok(sizes.every(size => Number.isSafeInteger(size) && size > 0));
    const numbers = [...row.matchAll(/data-number="([\d.]+)"/g)].map(match => match[1]);
    assert.deepEqual(numbers, [
      ...sizes.map(bytes => (bytes / 1e6).toFixed(2)),
      String(Math.round(100 * (1 - sizes[0] / sizes[1])))
    ]);
    if (key === 'download_bytes') {
      assert.deepEqual([...row.matchAll(/<small>(\w+)<\/small>/g)].map(m => m[1]), apps.map(app => app.format));
    }
  }
});

test('all languages explain the download and extracted app measurements', () => {
  for (const [, lang] of html.matchAll(/<option value="([a-z]+)"/g)) {
    const locales = {};
    if (lang !== 'en') runInNewContext(readFileSync('locales/' + lang + '.js', 'utf8'), { locales });
    for (const key of ['termDownloadSize', 'termAppSize', 'termSizeMethod', 'termSizeData']) {
      const text = lang === 'en' ? html.split('data-i18n="' + key + '">')[1].split('<')[0] : locales[lang][key];
      assert.ok(text?.trim(), lang + ' ' + key);
      if (key === 'termSizeMethod') assert.match(text, /DMG.*ZIP.*\.app/, lang);
    }
  }
});
