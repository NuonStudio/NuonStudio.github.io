const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const page = readFileSync('nterm/index.html', 'utf8');
const home = readFileSync('index.html', 'utf8');
const locales = {};
for (const [, lang] of page.matchAll(/<option value="([a-z]+)"/g)) {
  runInNewContext(readFileSync('locales/' + lang + '.js', 'utf8'), { locales });
}

function copy(lang, key) {
  if (lang !== 'en' || locales.en[key]) return locales[lang][key];
  return page.split('data-i18n="' + key + '">')[1]?.split('\n')[0];
}

function displayed(html, key, end) {
  const row = html.split('data-i18n="' + key + '"')[1].split(end)[0];
  return [...row.matchAll(/data-number="([\d.]+)">([\d.]+)/g)].map(([, number, text]) => {
    assert.equal(text, number, key + ' with JavaScript disabled');
    return number;
  });
}

test('nTerm screenshots cover both themes and match the selected interface language', () => {
  assert.match(page, /class="cursor" href="#personalize"/);
  assert.match(page, /id="looks-image".*width="1168" height="704"/);
  const views = [...page.matchAll(/data-view="(\w+)" aria-controls="looks-image"/g)].map(m => m[1]);
  assert.deepEqual(views, ['prompt', 'cursor', 'hair']);
  for (const lang of Object.keys(locales)) {
    assert.match(copy(lang, 'termRequirements'), /11/);
    assert.ok(copy(lang, 'termLooksLink')?.trim());
    assert.ok(copy(lang, 'termPets')?.trim());
    assert.match(copy(lang, 'termHair'), /⇧⌘H/);
    assert.match(copy(lang, 'termLooksGuide'), /⌘,.*⌘3.*⌘4/);
    for (const view of views) {
      const key = 'term' + view[0].toUpperCase() + view.slice(1);
      assert.ok(copy(lang, key + 'View')?.trim());
      assert.ok(copy(lang, key + 'Alt')?.trim());
      for (const theme of ['light', 'dark']) {
        const prefix = view === 'prompt' ? '' : lang + '-';
        const image = readFileSync(`nterm/looks/${prefix}${theme}-${view}.webp`);
        assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8L');
        const dimensions = image.readUInt32LE(21);
        assert.equal((dimensions & 0x3fff) + 1, 1168);
        assert.equal(((dimensions >> 14) & 0x3fff) + 1, 704);
      }
    }
  }
});

test('the comparison identifies the earlier iTerm2 run and both scroll samples', () => {
  const sizes = readFileSync('nterm/sizes.csv', 'utf8').trim().split('\n');
  const [, version] = sizes[1].split(',');
  const [, baseline] = sizes[2].split(',');
  assert.ok(page.includes(`nTerm ${version} · `));
  assert.ok(page.includes(`iTerm2 ${baseline} · `));
  assert.match(home, /href="\.\/nterm\/#performance"><span data-i18n="homeTermBasis"/);
  for (const lang of Object.keys(locales)) {
    const basis = lang === 'en' ? home.split('data-i18n="homeTermBasis">')[1].split('<')[0] : locales[lang].homeTermBasis;
    assert.ok(basis.includes('iTerm2 ' + baseline) && basis.includes('M2'), lang);
    assert.match(copy(lang, 'termRetest'), /nTerm.*iTerm2/, lang);
    assert.match(copy(lang, 'termSampleNote'), /iTerm2.*5[,. ]000/, lang);
    assert.match(copy(lang, 'termWorkloads'), /360/, lang);
    assert.match(copy(lang, 'termWorkloads'), /4[,. ]320/, lang);
  }
});

test('nTerm comparison, homepage and summaries use the same three-run medians', () => {
  const [header, ...lines] = readFileSync('nterm/measurements.csv', 'utf8').trim().split('\n');
  const fields = header.split(',');
  const runs = lines.map(line => line.split(','));
  assert.equal(runs.length, 6);
  function median(app, key) {
    const rows = runs.filter(row => row[0] === app);
    assert.deepEqual(rows.map(row => row[1]), ['1', '2', '3']);
    const values = rows.map(row => Number(row[fields.indexOf(key)]));
    assert.ok(values.every(v => Number.isFinite(v) && v > 0), key);
    return values.sort((a, b) => a - b)[1];
  }
  const rows = [
    ['termCursor', 'idle_cpu_hidden_percent', 2],
    ['termCursorBlink', 'idle_cpu_blinking_percent', 2],
    ['termHtop', 'htop_cpu_percent', 2],
    ['termScroll', 'scroll_cpu_percent', 2],
    ['termMemory', 'idle_footprint_MiB', 1],
    ['termOpen', 'launch_ms', 0],
    ['termClose', 'close_ms', 0]
  ];
  const table = {};
  for (const [key, metric, digits] of rows) {
    const nt = median('nTerm', metric), it = median('iTerm2', metric);
    table[key] = [nt.toFixed(digits), it.toFixed(digits), String(Math.round(100 * (1 - nt / it)))];
    assert.deepEqual(displayed(page, key, '</tr>'), table[key], key);
  }
  const launch = table.termOpen[0], htop = table.termHtop[2], scroll = table.termScroll[2];
  const bytes = readFileSync('nterm/sizes.csv', 'utf8').split('\n')[1].split(',')[4];
  assert.deepEqual(displayed(home, 'homeTermOpen', '</dd>'), [launch]);
  assert.deepEqual(displayed(home, 'homeTermHtop', '</dd>'), [htop]);
  assert.deepEqual(displayed(home, 'homeTermScroll', '</dd>'), [scroll]);
  assert.deepEqual(displayed(home, 'homeTermSize', '</dd>'), [(Number(bytes) / 1e6).toFixed(2)]);
  for (const lang of Object.keys(locales)) {
    assert.match(copy(lang, 'termResult'), new RegExp(htop + '(?:&nbsp;|\\s)*%'), lang);
    assert.match(copy(lang, 'termSummary'), new RegExp(launch + '.*' + scroll + '(?:&nbsp;|\\s)*%'), lang);
  }
  const overview = readFileSync('llms.txt', 'utf8').split('\n').find(s => s.startsWith('- **nTerm '));
  assert.match(overview, new RegExp(launch + ' ms.*' + htop + '%.*' + scroll + '%'));
});
