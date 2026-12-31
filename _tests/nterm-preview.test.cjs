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
  return [...row.matchAll(/data-number="(-?[\d.]+)">(-?[\d.]+)/g)].map(([, number, text]) => {
    assert.equal(text, number, key + ' with JavaScript disabled');
    return number;
  });
}

test('the comparison precedes personalization, and both previews remain directly linked', () => {
  const sections = [...page.matchAll(/<section [^>]*id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(sections, ['performance', 'personalize', 'install']);
  for (const id of sections) assert.ok(page.includes('href="#' + id + '"'));
});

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

const terminals = ['nTerm', 'iTerm2'];
const trials = ['1', '2', '3', '4', '5', '6'];

function loadCsv(name) {
  const [header, ...lines] = readFileSync('nterm/' + name + '.csv', 'utf8').trim().split('\n');
  const keys = header.split(',');
  return lines.map(line => {
    const fields = line.split(',');
    assert.equal(fields.length, keys.length);
    return Object.fromEntries(keys.map((key, i) => [key, fields[i]]));
  });
}

function median(rows, key) {
  assert.deepEqual(rows.map(row => row.run), trials);
  const values = rows.map(row => Number(row[key])).sort((a, b) => a - b);
  assert.ok(values.every(v => Number.isFinite(v) && v >= 0), key);
  return (values[2] + values[3]) / 2;
}

const measurements = loadCsv('measurements');
const scheduling = loadCsv('scheduling');

test('nTerm identifies both test packages, the shared workload and scheduling limits', () => {
  const [nt, it] = loadCsv('sizes');
  assert.ok(page.includes('nTerm v' + nt.version + ' · iTerm2 ' + it.version));
  assert.ok(page.includes('nTerm <span class="version">v' + nt.version + '</span>'));
  assert.ok(page.includes('iTerm2 <span class="version">' + it.version + '</span>'));
  assert.match(page, /Apple M2 · 16 GiB .*1920 × 1080 pt \(2×\) · 3840 × 2160 px · 60 Hz/);
  assert.match(home, /href="\.\/nterm\/#performance"><span data-i18n="homeTermBasis"/);
  assert.match(page, /href="\.\/scheduling\.csv" download/);
  const prerelease = { en: /prerelease/, zh: /预发布版/, ja: /プレビュー版/, ko: /사전 출시/, fr: /préversion/i, de: /Vorabversion/ };
  for (const lang of Object.keys(locales)) {
    const basis = lang === 'en' ? home.split('data-i18n="homeTermBasis">')[1].split('<')[0] : locales[lang].homeTermBasis;
    assert.ok(basis.includes('iTerm2 ' + it.version) && basis.includes('M2') && basis.includes('6'), lang);
    assert.ok(basis.includes('nTerm v' + nt.version), lang);
    assert.match(basis, prerelease[lang], lang);
    assert.match(copy(lang, 'termBuilds'), prerelease[lang], lang);
    assert.ok(copy(lang, 'termBuilds').includes('nTerm v' + nt.version), lang);
    assert.match(copy(lang, 'termSampleNote'), prerelease[lang], lang);
    assert.match(copy(lang, 'termRetest'), /nTerm.*DMG.*iTerm2.*ZIP/, lang);
    assert.match(copy(lang, 'termSampleNote'), /nTerm.*iTerm2.*5[,. ]000.*macOS/, lang);
    assert.match(copy(lang, 'termSetup'), /Menlo 14.*209.*50.*117.*32.*6.*3/, lang);
    assert.ok(copy(lang, 'termCursorBlink')?.trim(), lang);
    assert.match(copy(lang, 'termHtopMemory'), /htop/, lang);
    assert.ok(copy(lang, 'termScrollMemory')?.trim(), lang);
    assert.match(copy(lang, 'termResources'), /12.*13/, lang);
    assert.match(copy(lang, 'termTiming'), /zsh.*htop/, lang);
    assert.match(copy(lang, 'termWorkloads'), /nTerm.*iTerm2 3\.7\.11.*120.*360.*4[,. ]320.*36.*30/, lang);
    assert.match(copy(lang, 'termCoreNote'), /macOS/, lang);
    for (const key of ['termScrollP', 'termScrollEnergy', 'termSchedulingData']) {
      assert.ok(copy(lang, key)?.trim(), lang + ' ' + key);
    }
  }
});

test('nTerm comparison, homepage and summaries use the same six-run medians', () => {
  assert.equal(measurements.length, 2 * trials.length);
  assert.ok(!page.includes('data-i18n="termCursor"'));
  assert.ok(!('idle_cpu_hidden_percent' in measurements[0]));
  const rows = [
    ['termCursorBlink', 'idle_cpu_blinking_percent', 2],
    ['termHtop', 'htop_cpu_percent', 2],
    ['termScroll', 'scroll_cpu_percent', 2],
    ['termMemory', 'idle_footprint_MiB', 1],
    ['termHtopMemory', 'htop_footprint_MiB', 1],
    ['termScrollMemory', 'scroll_footprint_MiB', 1],
    ['termOpen', 'launch_ms', 0],
    ['termClose', 'close_ms', 0]
  ];
  const table = {};
  for (const [key, metric, digits] of rows) {
    const [nt, it] = terminals.map(app => median(measurements.filter(row => row.terminal === app), metric));
    assert.ok(nt > 0 && it > 0);
    table[key] = [nt.toFixed(digits), it.toFixed(digits), String(Math.round(100 * (1 - nt / it)))];
    assert.deepEqual(displayed(page, key, '</tr>'), table[key], key);
  }
  const launch = table.termOpen[0], htop = table.termHtop[0], scroll = table.termScroll[0];
  assert.deepEqual(displayed(home, 'homeTermOpen', '</dd>'), [launch]);
  assert.deepEqual(displayed(home, 'homeTermHtop', '</dd>'), [table.termHtop[2]]);
  assert.deepEqual(displayed(home, 'homeTermScroll', '</dd>'), [table.termScroll[2]]);
  assert.deepEqual(displayed(home, 'homeTermSize', '</dd>'), [(loadCsv('sizes')[0].download_bytes / 1e6).toFixed(2)]);
  for (const lang of Object.keys(locales)) {
    const cpu = value => Number(value).toLocaleString(lang, {
      minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false
    }) + '%';
    const normalize = key => copy(lang, key).replace(/&nbsp;|\s/g, '');
    assert.ok(normalize('termResult').includes(table.termHtop[2] + '%'), lang);
    assert.ok(normalize('termSummary').includes(launch), lang);
    assert.ok(normalize('termSummary').includes(cpu(scroll)), lang);
    assert.ok(normalize('termSummary').includes(table.termScroll[2] + '%'), lang);
    assert.ok(copy(lang, 'termScrollEnergy').includes('12'), lang);
  }
  const overview = readFileSync('llms.txt', 'utf8').split('\n').find(s => s.startsWith('- **nTerm'));
  assert.ok(overview.includes(launch + ' ms'));
  assert.ok(overview.includes(htop + '%') && overview.includes(scroll + '%'));
  assert.ok(overview.includes(table.termHtop[1] + '%') && overview.includes(table.termScroll[1] + '%'));
  assert.ok(overview.includes(page.match(/\d{4}-\d{2}-\d{2}/)[0]));
  assert.match(overview, /six runs.*macOS/);
  assert.ok(page.includes('opened in ' + launch + ' ms and used ' + htop + '% CPU'));
});

test('batch output starts expanded and the test method starts collapsed', () => {
  assert.match(page, /<details class="throughput" open>\s*<summary id="output-speed"/);
  assert.match(page, /<details>\s*<summary data-i18n="termTest"/);
});

test('batch output compares UTF-8 Chinese logs and ANSI color logs using six runs per app', () => {
  const formats = [
    ['termChinese', 'chinese_utf8_MiB_s', /UTF-8/],
    ['termAnsi', 'ansi_color_MiB_s', /ANSI/]
  ];
  assert.match(page, /aria-labelledby="output-speed"[\s\S]*?MiB\/s ↑/);
  const columns = Object.keys(measurements[0]).filter(key => key.endsWith('_MiB_s'));
  assert.deepEqual(columns, formats.map(([, column]) => column));
  const outputTable = page.split('aria-labelledby="output-speed"')[1].split('</table>')[0];
  const rows = [...outputTable.matchAll(/<th scope="row" data-i18n="([^"]+)"/g)];
  assert.deepEqual(rows.map(match => match[1]), formats.map(([key]) => key));
  assert.equal(copy('zh', 'termChinese'), 'UTF-8 中文日志');
  assert.ok(outputTable.includes('>UTF-8 Chinese logs</th>'));
  for (const [key, column, label] of formats) {
    const rates = terminals.map(app => median(measurements.filter(row => row.terminal === app), column));
    assert.ok(rates.every(rate => rate > 0));
    const change = 100 * (rates[0] / rates[1] - 1);
    assert.deepEqual(displayed(page, key, '</tr>'), [
      ...rates.map(rate => rate.toFixed(2)), Math.abs(change).toFixed(1)
    ], key);
    const row = page.split('data-i18n="' + key + '"')[1].split('</tr>')[0];
    assert.ok(row.includes(change < 0 ? '<td class="loss">−' : '<td class="gain">+'), key);
    assert.ok(row.includes(Math.abs(change).toFixed(1) + '%</span>'), key);
    for (const lang of Object.keys(locales)) assert.match(copy(lang, key), label, lang);
  }
  for (const lang of Object.keys(locales)) {
    assert.ok(copy(lang, 'termOutput')?.trim(), lang);
    assert.ok(copy(lang, 'termRateChange')?.trim(), lang);
    assert.match(copy(lang, 'termOutputNote'), /UTF-8.*ANSI.*6 MiB.*65[,. ]536.*6.*iTerm2/, lang);
  }
});

test('core time and energy readings match each paired CPU sample and the scrolling table', () => {
  const metrics = {
    idle_blinking: 'idle_cpu_blinking_percent',
    htop: 'htop_cpu_percent',
    scroll: 'scroll_cpu_percent'
  };
  assert.equal(scheduling.length, measurements.length * Object.keys(metrics).length);
  for (const [scenario, metric] of Object.entries(metrics)) {
    for (const terminal of terminals) {
      const rows = scheduling.filter(row => row.terminal === terminal && row.scenario === scenario);
      assert.deepEqual(rows.map(row => row.run), trials);
      assert.equal(rows.filter(row => row.order_in_pair === '1').length, 3);
      for (const row of rows) {
        const match = measurements.find(m => m.terminal === terminal && m.run === row.run);
        const total = Number(row.cpu_time_ms);
        const p = Number(row.p_core_time_ms), e = Number(row.e_core_time_ms);
        assert.ok(p >= 0 && e >= 0 && Math.abs(p + e - total) < 0.00001);
        assert.ok(Math.abs(100 * p / total - row.p_core_cpu_time_percent) < 0.001);
        assert.ok(Math.abs(100 * e / total - row.e_core_cpu_time_percent) < 0.001);
        assert.ok(Number(row.estimated_cpu_energy_mJ) > 0);
        assert.ok(Math.abs(row.duration_s - 12) < 0.06);
        assert.ok(Math.abs(total / (10 * row.duration_s) - match[metric]) < 0.01);
      }
    }
    for (const run of trials) {
      const pair = scheduling.filter(row => row.scenario === scenario && row.run === run);
      assert.deepEqual(pair.map(row => row.order_in_pair).sort(), ['1', '2']);
      assert.ok(Number.isFinite(Number(pair[0].gap_between_apps_s)) && Number(pair[0].gap_between_apps_s) >= 0);
      assert.equal(pair[0].gap_between_apps_s, pair[1].gap_between_apps_s);
    }
  }
  const scrolling = terminals.map(app => scheduling.filter(row => row.terminal === app && row.scenario === 'scroll'));
  assert.deepEqual(displayed(page, 'termScrollP', '</tr>'),
    scrolling.map(rows => median(rows, 'p_core_cpu_time_percent').toFixed(1)));
  assert.deepEqual(displayed(page, 'termScrollEnergy', '</tr>'),
    scrolling.map(rows => (median(rows, 'estimated_cpu_energy_mJ') / 1000).toFixed(2)));
});
