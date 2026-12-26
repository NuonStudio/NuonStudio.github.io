// A local README sample. Only the working tree is editable.
(() => {
  const demo = document.querySelector('.readme-demo');
  if (!demo) return;
  // Keep previously shared links to this example working.
  if (location.hash === '#pro') location.replace('#markdown');

  const icon = paths => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const box = '<rect x="3" y="4" width="18" height="16" rx="2"/>';
  const pencil = icon('<path d="M14 6l4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15z"/>');
  demo.insertAdjacentHTML('afterbegin', `
    <div class="md-window">
      <div class="md-bar">
        <div class="md-file">
          ${icon('<path d="M8 5h.1M8 12h.1M8 19h.1M15 5h.1M15 12h.1M15 19h.1" stroke-width="3.6"/>')}
          <strong>README.md</strong>
          <span class="md-plus"></span><span class="md-minus"></span>
        </div>
        <div class="md-controls">
          <label class="md-mode">
            <span></span>${icon('<path d="m6 9 6 6 6-6"/>')}
            <select aria-label="Markdown"></select>
          </label>
          <button type="button" data-layout="unified">${icon(box + '<path d="M3 12h18"/>')}</button>
          <button type="button" data-layout="split">${icon(box + '<path d="M12 4v16"/>')}</button>
        </div>
      </div>
      <div class="md-page"></div>
      <div class="md-status">
        <span class="md-origin"></span>
        <span>UTF-8</span>
        <button type="button" class="md-reset">${icon('<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>')}</button>
      </div>
    </div>`);

  const view = demo.querySelector('select');
  const page = demo.querySelector('.md-page');
  const layouts = [...demo.querySelectorAll('[data-layout]')];
  const reset = demo.querySelector('.md-reset');
  const edits = new Map();
  let original, sample, active, split = false;
  const current = i => edits.get(i) ?? sample[i];
  const source = () => view.value === 'source';
  const preview = () => view.value === 'preview';

  // The sample uses headings, paragraphs, list items, bold text and inline code.
  // Keep formatted runs separate so a formatting-only edit is visible in the diff.
  function parse(raw) {
    const match = !source() && raw.match(/^(#{1,6}|[-+*])\s+/);
    const kind = !match ? 'text' : match[1][0] === '#' ? 'h' + match[1].length : 'item';
    const runs = [];
    function add(text, style) {
      const tokens = text.match(/\d+(?:[.,\u00a0]\d+)*|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{Script=Latin}\p{Script=Hangul}\p{M}_]+|\s+|./gu) || [];
      for (const word of tokens) runs.push({word, style});
    }
    if (source()) add(raw, 'span');
    else {
      const body = raw.slice(match ? match[0].length : 0);
      let start = 0;
      for (const token of body.matchAll(/\*\*([^*]+)\*\*|`([^`]+)`/g)) {
        add(body.slice(start, token.index), 'span');
        add(token[1] || token[2], token[1] ? 'strong' : 'code');
        start = token.index + token[0].length;
      }
      add(body.slice(start), 'span');
    }
    return {kind, runs};
  }

  // Align words within corresponding blocks. Each editable source line is capped at 160 characters.
  function compare(left, right) {
    if (left.kind !== right.kind) return true;
    const a = left.runs, b = right.runs;
    const same = (i, j) => a[i].word === b[j].word && a[i].style === b[j].style;
    const lengths = Array.from({length: a.length + 1}, () => new Uint16Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; --i) {
      for (let j = b.length - 1; j >= 0; --j) {
        lengths[i][j] = same(i, j) ? 1 + lengths[i + 1][j + 1]
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
      }
    }
    let i = 0, j = 0;
    while (i < a.length && j < b.length) {
      if (same(i, j)) a[i++].unchanged = b[j++].unchanged = true;
      else if (lengths[i + 1][j] > lengths[i][j + 1]) i++;
      else j++;
    }
    return lengths[0][0] !== a.length || a.length !== b.length;
  }

  function line(i, block, sign, editable) {
    const row = document.createElement(editable ? 'button' : 'div');
    row.className = 'md-line md-' + block.kind;
    if (source()) row.dataset.number = i + 1;
    if (sign) row.dataset.sign = sign;
    if (editable) {
      row.type = 'button';
      row.dataset.line = i;
      row.title = messages.mdTools[2];
      row.setAttribute('aria-label', messages.mdTools[2] + ' · ' + (current(i) || 'README.md'));
      row.insertAdjacentHTML('beforeend', pencil);
    }
    const content = document.createElement('span');
    content.className = 'md-content';
    for (const run of block.runs) {
      const span = document.createElement(run.style);
      span.textContent = run.word;
      if (sign && !run.unchanged) span.className = 'md-word';
      content.append(span);
    }
    row.append(content);
    return row;
  }

  function paintRow(pair, i) {
    const before = parse(original[i]), after = parse(current(i));
    const changed = compare(before, after);
    pair.replaceChildren();
    if (!preview() && (split || changed)) pair.append(line(i, before, changed ? '−' : '', false));
    if (!preview() || current(i)) pair.append(line(i, after, changed && !preview() ? '+' : '', !preview()));
    pair.hidden = !source() && !current(i) && (!original[i] || preview());
  }

  function counts() {
    const changes = original.filter((raw, i) => raw !== current(i)).length;
    demo.querySelector('.md-plus').textContent = '+' + changes;
    demo.querySelector('.md-minus').textContent = '−' + changes;
  }

  function render() {
    active = null;
    demo.querySelector('.md-mode span').textContent = view.selectedOptions[0].textContent;
    layouts.forEach((button, i) => {
      button.hidden = preview();
      button.setAttribute('aria-pressed', String(Boolean(i) === split));
    });
    page.classList.toggle('md-split', split && !preview());
    page.classList.toggle('md-source', source());
    page.replaceChildren();
    original.forEach((_, i) => {
      const pair = document.createElement('div');
      pair.className = 'md-pair';
      paintRow(pair, i);
      page.append(pair);
    });
    counts();
  }

  function beginEdit(button) {
    const i = Number(button.dataset.line);
    if (active?.index === i) return active.input.focus();
    active?.finish();
    const pair = button.parentElement;
    const previous = current(i);
    const editor = document.createElement('div');
    editor.className = 'md-editor';
    const input = document.createElement('input');
    input.setAttribute('aria-label', messages.mdTools[2] + ' README.md');
    input.spellcheck = false;
    input.maxLength = 160;
    input.value = previous;
    const save = document.createElement('button');
    save.type = 'button';
    save.textContent = messages.mdTools[6];
    editor.append(input, save);
    pair.after(editor);

    function update(value) {
      if (value === sample[i]) edits.delete(i);
      else edits.set(i, value);
      paintRow(pair, i);
      counts();
    }
    function finish(cancel = false) {
      if (cancel) update(previous);
      editor.remove();
      active = null;
      pair.querySelector('button')?.focus({preventScroll: true});
    }
    active = {index: i, input, finish};
    input.addEventListener('input', () => update(input.value));
    input.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape' || event.key === 'Enter' ||
          ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's')) {
        event.preventDefault();
        finish(event.key === 'Escape');
      }
    });
    save.addEventListener('click', () => finish());
    input.focus();
    const value = previous.match(/\*\*([^*]+)\*\*/);
    if (value) input.setSelectionRange(value.index + 2, value.index + 2 + value[1].length);
    else input.setSelectionRange(previous.match(/^(#{1,6}|[-+*])\s+/)?.[0].length || 0, previous.length);
  }

  page.addEventListener('click', event => {
    const button = event.target.closest('button[data-line]');
    if (button) beginEdit(button);
  });
  layouts.forEach((button, i) => button.addEventListener('click', () => {
    split = Boolean(i);
    render();
  }));
  reset.addEventListener('click', () => {
    edits.clear();
    split = false;
    view.value = 'compare';
    render();
  });
  view.addEventListener('change', render);

  function localize() {
    const {mdViews, mdTools, forecast, drafts, feedback} = messages;
    function documentLines(side) {
      return [forecast[0].slice(1), '', forecast[side].replace(/\[([^\]]+)\]/g, '**$1**'), '',
        feedback[0], '', ...[drafts, feedback].map(item => '- ' + item[side].replace(/[\[\]]/g, ''))];
    }
    original = documentLines(1);
    sample = documentLines(2);
    const mode = view.value || 'compare';
    view.replaceChildren(...['compare', 'source', 'preview'].map((id, i) => new Option(mdViews[i], id)));
    view.value = mode;
    for (const [button, idx] of [[layouts[0], 0], [layouts[1], 1], [reset, 3]]) {
      button.title = mdTools[idx];
      button.setAttribute('aria-label', mdTools[idx]);
    }
    demo.querySelector('.md-origin').textContent = mdTools[4] + ' → ' + mdTools[5];
    render();
  }
  localize();
  document.addEventListener('localechange', localize);
})();
