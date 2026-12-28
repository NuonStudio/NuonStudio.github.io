// Render only the visible license text. File indexes refer to the shared text table.
(() => {
  const terminal = document.currentScript.dataset.product === 'nterm';
  const catalog = terminal
    ? (typeof ntermNotices === 'undefined' ? null : ntermNotices)
    : (typeof gituiNotices === 'undefined' ? null : gituiNotices);
  const projects = terminal ? [
    ['portable-pty', 'terminal', 'green', 'termLicensesPty'],
    ['regex-automata', 'search', 'blue', 'termLicensesSearch'],
    ['unicode-width', 'width', 'purple', 'termLicensesWidth'],
    ['unicode-segmentation', 'segment', 'coral', 'termLicensesGrapheme']
  ] : [
    ['libgit2', 'branch', 'blue', 'licensesGit'],
    ['OpenSSL', 'shield', 'green', 'licensesHttps'],
    ['libssh2', 'terminal', 'purple', 'licensesSsh']
  ];
  if (!catalog ||
      !projects.every(([name]) => catalog.packages.some(pkg => pkg.name === name))) {
    document.querySelector('#fallback').hidden = false;
    return;
  }
  const { packages, texts } = catalog;
  const list = document.querySelector('#entries');
  const row = document.querySelector('#row');
  const ordered = projects.map(([name, symbol, color, purpose]) => {
    const pkg = packages.find(item => item.name === name);
    const el = row.content.firstElementChild.cloneNode(true);
    el.querySelector('b').textContent = name;
    el.querySelector('.purpose').dataset.message = purpose;
    el.querySelector('.license').textContent = pkg.license;
    el.querySelector('.icon').classList.add(color);
    el.querySelector('use').setAttribute('href', '#' + symbol);
    el.querySelector('.files a').href = pkg.url;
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
    list.append(el);
    return pkg;
  });
  localizeControls(list);

  document.querySelector('#download').addEventListener('click', () => {
    const notices = ordered.map(pkg => [
      pkg.name,
      pkg.url,
      pkg.license,
      ...pkg.files.map(file => file.name + '\n\n' + texts[file.text])
    ].join('\n\n')).join('\n\n' + '='.repeat(72) + '\n\n');
    const url = URL.createObjectURL(new Blob([notices], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.download = (terminal ? 'nTerm' : 'GitUI') + '-Selected-Licenses.txt';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.querySelector('.catalog-body').hidden = false;
})();
