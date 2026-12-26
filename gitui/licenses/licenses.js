// Render only the visible license text. File indexes refer to the shared text table.
(() => {
  if (typeof gituiNotices === 'undefined') {
    document.querySelector('#fallback').hidden = false;
    return;
  }
  const { packages, texts } = gituiNotices;
  const list = document.querySelector('#entries');
  const catalog = document.querySelector('.catalog-body');
  const row = document.querySelector('#row');
  const query = document.querySelector('#query');
  const count = document.querySelector('#count');
  const empty = document.querySelector('#empty');
  const download = document.querySelector('#download');
  const native = new Map([
    ['libgit2', ['branch', 'blue']],
    ['OpenSSL', ['shield', 'green']],
    ['libssh2', ['terminal', 'purple']]
  ]);
  const first = [...native.keys()];
  const rank = pkg => native.has(pkg.name) ? first.indexOf(pkg.name) : first.length;
  const ordered = [...packages].sort((a, b) => rank(a) - rank(b));
  const entries = ordered.map(pkg => {
    const el = row.content.firstElementChild.cloneNode(true);
    el.querySelector('b').textContent = pkg.name;
    el.querySelector('.version').textContent = pkg.version;
    el.querySelector('.license').textContent = pkg.license;
    if (native.has(pkg.name)) {
      const [symbol, color] = native.get(pkg.name);
      el.querySelector('.icon').classList.add(color);
      el.querySelector('use').setAttribute('href', '#' + symbol);
    }
    const source = el.querySelector('.files a');
    source.href = pkg.url;
    const selector = el.querySelector('select');
    const text = el.querySelector('pre');
    for (const file of pkg.files) selector.add(new Option(file.name, file.text));
    selector.disabled = pkg.files.length < 2;
    function read() {
      text.textContent = el.open ? texts[selector.value] : '';
      text.scrollTop = 0;
    }
    selector.addEventListener('change', read);
    el.addEventListener('toggle', read);
    return { el, source, selector, search: [pkg.name, pkg.version, pkg.license].join(' ').toLowerCase() };
  });

  function filter() {
    if (catalog.getBoundingClientRect().top < 0) catalog.scrollIntoView({ behavior: 'instant' });
    const words = query.value.trim().toLowerCase().split(/\s+/);
    const results = entries.filter(entry => words.every(word => entry.search.includes(word)));
    list.replaceChildren(...results.map(entry => entry.el));
    count.textContent = results.length === entries.length ? entries.length : results.length + ' / ' + entries.length;
    empty.hidden = results.length !== 0;
  }

  function translate() {
    query.placeholder = messages.licensesSearch;
    query.setAttribute('aria-label', messages.licensesSearch);
    download.title = messages.licensesDownload;
    for (const {source, selector} of entries) {
      source.querySelector('span').textContent = messages.licensesSource;
      selector.setAttribute('aria-label', messages.licensesFile);
    }
  }

  download.addEventListener('click', () => {
    const notices = ordered.map(pkg => [
      pkg.name + ' ' + pkg.version,
      pkg.url,
      pkg.license,
      ...pkg.files.map(file => file.name + '\n\n' + texts[file.text])
    ].join('\n\n')).join('\n\n' + '='.repeat(72) + '\n\n');
    const url = URL.createObjectURL(new Blob([notices], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.download = 'GitUI-THIRD-PARTY-NOTICES.txt';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  query.addEventListener('input', filter);
  document.querySelector('#clear').addEventListener('click', () => {
    query.value = '';
    query.focus();
    filter();
  });
  document.addEventListener('localechange', translate);
  translate();
  filter();
  catalog.hidden = false;
})();
