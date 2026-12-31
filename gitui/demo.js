// One sample repository drives each interactive view. Icons match the native GitUI toolbar.
(() => {
  const icons = {
    ai: ['0 0 24 24', 0, '<path fill="currentColor" fill-rule="evenodd" d="M1 20L7.1 4H10.4L16.5 20H13.45L11.99 15.8H5.45L3.97 20ZM6.27 13.42H11.15L8.73 6.7ZM19 4H21.92V20H19Z"/>'],
    branch: ['0 0 24 24', 2.1, '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>'],
    chevron_down: ['0 0 24 24', 2.4, '<path d="M6 9 L12 15 L18 9"/>'],
    chevron_right: ['0 0 24 24', 2.4, '<path d="M9 6 L15 12 L9 18"/>'],
    close: ['0 0 24 24', 2.2, '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'],
    document: ['0 0 24 24', 2, '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2 L14 8 L20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>'],
    editor_mode: ['0 0 24 24', 1.9, '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m-6-6h6m5-5-2 3 2 3m3-6 2 3-2 3"/>'],
    fetch: ['0 0 24 24', 2, '<path d="M4 13.9A6.5 6.5 0 1 1 15.7 7h1.8a4.2 4.2 0 0 1 2.2 7.8"/><line x1="12" y1="11" x2="12" y2="20"/><path d="M8.5 16.5 L12 20 L15.5 16.5"/>'],
    folder: ['0 0 24 24', 2, '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'],
    folder_open: ['0 0 24 24', 2, '<path d="m6 14.5 1.5-2.9A2 2 0 0 1 9.24 10.5H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>'],
    grip_v: ['0 0 8 14', 0, '<circle cx="2" cy="2" r="1" fill="currentColor"/><circle cx="6" cy="2" r="1" fill="currentColor"/><circle cx="2" cy="7" r="1" fill="currentColor"/><circle cx="6" cy="7" r="1" fill="currentColor"/><circle cx="2" cy="12" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/>'],
    layout_custom: ['0 0 16 16', 1.5, '<rect x="2" y="2" width="12" height="12" rx="1.5"/><line x1="8" y1="2" x2="8" y2="14"/><line x1="2" y1="8" x2="14" y2="8"/>'],
    moon: ['0 0 24 24', 2, '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'],
    more_horizontal: ['0 0 24 24', 2, '<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>'],
    pencil: ['0 0 24 24', 2, '<line x1="12" y1="20" x2="21" y2="20"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>'],
    pop: ['0 0 24 24', 2, '<path d="M22 12 L16 12 L14 15 L10 15 L8 12 L2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="12" y1="15" x2="12" y2="5"/><path d="M9 8 L12 5 L15 8"/>'],
    preview: ['0 0 24 24', 1.8, '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/>'],
    pull: ['0 0 24 24', 2.1, '<line x1="12" y1="3" x2="12" y2="15"/><path d="M6 9 L12 15 L18 9"/><line x1="6" y1="21" x2="18" y2="21"/>'],
    push: ['0 0 24 24', 2.1, '<line x1="12" y1="21" x2="12" y2="9"/><path d="M18 15 L12 9 L6 15"/><line x1="6" y1="3" x2="18" y2="3"/>'],
    refresh: ['0 0 24 24', 2, '<path d="M23 4 L23 10 L17 10"/><path d="M1 20 L1 14 L7 14"/><path d="M3.51 9a9 9 0 0 1 14.86-3.36L23 10"/><path d="M20.49 15a9 9 0 0 1-14.86 3.36L1 14"/>'],
    repository: ['0 0 24 24', 1.8, '<path d="M4 18.5V5a2.5 2.5 0 0 1 2.5-2.5H20V21H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M10 2.5V10l2.5-1.75L15 10V2.5"/>'],
    search: ['0 0 24 24', 2.1, '<circle cx="11" cy="11" r="7.5"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'],
    settings: ['0 0 24 24', 2, '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'],
    sidebar: ['0 0 24 24', 2, '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/>'],
    split_diff: ['0 0 24 24', 2, '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/>'],
    stash: ['0 0 24 24', 2, '<path d="M22 12 L16 12 L14 15 L10 15 L8 12 L2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'],
    sun: ['0 0 24 24', 2, '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/>'],
    terminal: ['0 0 24 24', 2.1, '<path d="M4 17 L10 11 L4 5"/><line x1="12" y1="19" x2="20" y2="19"/>'],
    terminal_panel: ['0 0 24 24', 2, '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7.5 14.5 L10.5 11.8 L7.5 9.1"/><line x1="12.5" y1="14.8" x2="16.8" y2="14.8"/>'],
    unified_diff: ['0 0 24 24', 2, '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/>'],
    wrap_text: ['0 0 24 24', 1.9, '<path d="M3 5h18M3 10h14a4 4 0 0 1 0 8h-6m3-3-3 3 3 3M3 15h4M3 20h4"/>'],
    list_view: ['0 0 24 24', 2, '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>'],
  };
  const icon = name => {
    const [box, weight, shape] = icons[name];
    return `<svg aria-hidden="true" class="ic ${name}" viewBox="${box}" style="stroke-width:${weight}">${shape}</svg>`;
  };

  // The brackets mark the part of each line that changed.
  const commits = [
    {
      file: 'forecast.md', hash: 'fe917c1',
      author: 'Mia Chen', time: '14:32', line: 5,
      patchKey: 'forecast'
    },
    {
      file: 'review.md', hash: '54c9af2',
      author: 'Noah Lee', time: '11:06', line: 12,
      patchKey: 'drafts', related: [2, 5]
    },
    {
      file: 'review.md', hash: 'c5b2f43',
      author: 'Mia Chen', time: '10:14', line: 9,
      patchKey: 'feedback'
    },
    {
      file: 'styles.css', hash: '88e71bd',
      author: 'Alex Park', time: '10:02', line: 32,
      code: ['.article {', 'line-height: [1.5];', 'line-height: [1.6];']
    },
    {
      file: 'styles.css', hash: '0d601a9',
      author: 'Alex Park', time: '09:31', line: 31,
      code: ['.article {', 'font-family: [serif];', 'font-family: [system-ui];']
    },
    {
      file: 'review.md', hash: 'b4e52fc',
      author: 'Noah Lee', time: '09:12', line: 6,
      patchKey: 'access'
    },
    {
      file: 'drafts.toml', hash: '38ed41b',
      author: 'Mia Chen', time: '08:50', line: 3,
      code: ['[drafts]', 'public = [true]', 'public = [false]']
    },
    {
      file: 'theme.css', hash: 'f709283', related: [8],
      author: 'Alex Park', time: '08:31', line: 24,
      code: [':root {', '--ink: [#000000];', '--ink: [#13151f];']
    },
    {
      file: 'theme.css', hash: 'c431eda',
      author: 'Mia Chen', time: '08:14', line: 42,
      code: ['.page {', 'margin: [16px];', 'margin: [24px];']
    },
    {
      file: 'CHANGELOG.md', hash: '1adf9bc',
      author: 'Noah Lee', time: '08:01', line: 2,
      patchKey: 'changelog'
    }
  ];

  // Indices refer to rows, newest first. Parent links drive the lanes and the details pane.
  const parents = [[1], [3, 2], [5], [6], [8], [6], [7], [9, 8], [9], []];
  const lanes = [0, 0, 1, 0, 2, 1, 0, 0, 2, 0];
  const refs = [
    [['main', 'head'], ['origin/main', 'upstream']],
    [], [['review', 'local']], [], [['typography', 'local']], [], [], [], [], [['v1.2', 'tag']]
  ];

  function graph() {
    // Share one coordinate system so curves and nodes stay aligned when rows resize.
    const x = i => 15 + lanes[i] * 15;
    const y = i => 11 + i * 22;
    const paths = parents.flatMap((list, child) => list.map(parent => {
      const a = x(child), b = x(parent), top = y(child), bottom = y(parent);
      const lane = Math.max(lanes[child], lanes[parent]);
      const radius = Math.min(Math.abs(b - a) / 2, 10);
      let d = `M${a} ${top}`;
      if (a < b) d += `H${b-radius} Q${b} ${top} ${b} ${top+radius} V${bottom}`;
      else if (a > b) d += `V${bottom-radius} Q${a} ${bottom} ${a-radius} ${bottom} H${b}`;
      else d += `V${bottom}`;
      return `<path stroke="var(--lane${lane})" d="${d}"/>`;
    }));
    const nodes = commits.map((_, i) =>
      `<circle cx="${x(i)}" cy="${y(i)}" r="5" fill="var(--lane${lanes[i]})"/>`);
    return `<svg class="tracks" aria-hidden="true" viewBox="0 0 64 ${commits.length * 22}" preserveAspectRatio="none">
      <g stroke-width="1.5">${paths.join('')}</g>
      <g stroke="var(--panel)" stroke-width="1.5">${nodes.join('')}</g>
    </svg>`;
  }

  const action = (name, symbol) => `<button type="button" data-action="${name}">${icon(symbol)}</button>`;
  const bars = `<div class="toolbar">
    <span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="project" aria-hidden="true">${icon('repository')}Studio${icon('chevron_down')}</span>
    <span class="branch-name" aria-hidden="true">${icon('branch')}main</span>
    <i aria-hidden="true"></i>
    <span class="tool" aria-hidden="true">${icon('pull')}<span>Pull</span>${icon('chevron_down')}</span>
    <span class="tool" aria-hidden="true">${icon('push')}<span>Push</span>${icon('chevron_down')}</span>
    <span class="tool fetch-btn" aria-hidden="true">${icon('fetch')}<span>Fetch</span></span>
    <i class="extra" aria-hidden="true"></i>
    <span class="tool extra disabled" aria-hidden="true">${icon('stash')}<span>Stash</span></span>
    <span class="tool extra disabled" aria-hidden="true">${icon('pop')}<span>Pop</span></span>
    <i class="extra" aria-hidden="true"></i>${icon('refresh')}${icon('terminal')}
    <span class="ai-tool" aria-hidden="true">${icon('ai')}${icon('chevron_down')}</span>
    <span class="spacer" aria-hidden="true"></span>
    ${action('search', 'search')}
    <button type="button" data-action="theme">${icon('sun')}${icon('moon')}</button><i class="extra" aria-hidden="true"></i>
    ${action('side', 'sidebar')}${icon('terminal_panel')}${icon('layout_custom')}
    <span class="git-mode" aria-hidden="true"><b>Git</b>IDE</span>
    ${icon('settings')}${icon('more_horizontal')}
  </div>`;

  function sidebar() {
    const h = messages.historyLabels;
    const section = (name, n, open = false) =>
      `<div class="group">${icon(open ? 'chevron_down' : 'chevron_right')}${name}<span>${n}</span></div>`;
    return `${section(messages.localBranches, 3, true)}
      ${[0,2,4].map(i => `<button type="button" data-ref="${i}" class="branch${i === 0 ? ' checked' : ''}"><i></i>${refs[i][0][0]}</button>`).join('')}
      ${section(h.tags, 1)}
      ${section(messages.submodules, 0)}
      ${section(messages.remote, 1, true)}
      <div class="origin">${icon('chevron_right')}${icon('folder')}origin</div>
      <div class="repos"><div>${messages.repos}${icon('folder_open')}</div>
        <div class="checked">${icon('repository')}Studio</div>
      </div>`;
  }

  // Each example replaces a line. A merge also includes the other edits to that file.
  function totals(commit) {
    const changes = 1 + (commit.related?.length || 0);
    return `<span class="pos">+${changes}</span><span class="neg">−${changes}</span>`;
  }

  function row({ hash, author }, i) {
    const tags = refs[i].map(([label, kind]) => `<span class="ref ${kind}">${label}</span>`).join('');
    return `<button type="button" class="cols" data-index="${i}">
      <span></span><span class="subject">${tags}<span class="msg"></span></span>
      <span class="stat"><span>1 <span data-message="file"></span></span>${totals(commits[i])}</span>
      <span class="sha">${hash}</span><span class="author">${author}</span>
    </button>`;
  }

  function details(i) {
    const {file, hash, author, time} = commits[i];
    const h = messages.historyLabels;
    const parentLinks = parents[i].map(p => `<button type="button" data-ref="${p}">${commits[p].hash}</button>`).join(' ');
    return `<div class="detail-title">${icon('grip_v')}<b>${h.details}</b><span class="spacer"></span>
        <span class="modified">M</span>1 <span class="pos">A</span>0 <span class="neg">D</span>0</div>
      <div class="detail-files">${h.changedFiles} 1<span class="spacer"></span>${totals(commits[i])}${icon('list_view')}</div>
      <div class="selected-file">${icon('pencil')}${file}<span class="spacer"></span>${totals(commits[i])}</div>
      <div class="detail-msg"><span class="avatar">${author.split(' ').map(s => s[0]).join('')}</span><b>${messages.commitNames[i]}</b></div>
      <dl><dt>${messages.commit}</dt><dd class="hash">${hash}</dd>
        <dt>${messages.author}</dt><dd>${author}</dd><dt>${h.date}</dt><dd>2026/12/16 ${time}</dd>
        <dt>${h.parents}</dt><dd>${parentLinks || '—'}</dd></dl>`;
  }

  function patch(commit, preview, split, first = true) {
    const text = commit.code || messages[commit.patchKey];
    const highlight = value => {
      // The preview marks only the number group that changed.
      if (preview && commit.patchKey === 'forecast') {
        return value.replace(/\[(\d+)([^\]]*)\]/, '<mark>$1</mark>$2');
      }
      return value.replace(/\[(.*?)\]/, '<mark>$1</mark>');
    };
    const n = commit.line;
    const line = (kind, num, sign, value) =>
      `<div class="${kind}"><i>${num}</i><b>${sign}</b><span>${value}</span></div>`;
    let context = '';
    if (preview) {
      context = (first ? '<div class="md-project">Studio</div>' : '') + `<div class="md-section">${text[0].replace(/^#+ /, '')}</div>`;
    } else {
      context = line('context', n - 1, '', text[0]);
    }
    const extra = preview && commit.patchKey === 'forecast'
      ? `<div class="md-section md-extra">${messages.feedback[0].slice(3)}</div>` +
        `<button class="unchanged" data-action="expand" aria-expanded="false" type="button">${messages.historyLabels.expand}</button>` +
        [messages.drafts, messages.feedback].map(v => `<div class="md-bullet" hidden>• ${v[2].replace(/[[\]]/g, '')}</div>`).join('') : '';
    return `${context}<div class="change-pair${split ? ' paired' : ''}">` +
      line('minusline', n, '−', highlight(text[1])) +
      line('plusline', n, '+', highlight(text[2])) + `</div>${extra}`;
  }

  function mount(stage) {
    if (stage.dataset.mounted) return;
    stage.dataset.mounted = '1';
    const full = stage.classList.contains('workspace');
    const closeup = stage.classList.contains('closeup');
    const count = full ? 10 : closeup ? 6 : 7;
    stage.insertAdjacentHTML('afterbegin', `
      <div class="scene">
        <div class="native">
          ${bars}
          <div class="bodygrid">
            ${full ? '<aside class="side"></aside>' : ''}
            <div class="pane">
              <div class="cols labels" aria-hidden="true"><span>${icon('grip_v')}</span>
                <span data-message="description"></span><span class="stat" data-message="changes"></span>
                <span class="sha" data-message="commit"></span><span class="author" data-message="author"></span></div>
              <div class="lookup" hidden>${icon('search')}<input type="search" spellcheck="false"><span></span>${action('close', 'close')}</div>
              <div class="records">${graph()}${commits.slice(0,count).map(row).join('')}</div>
              ${full ? '<div class="details"></div>' : ''}
            </div>
          </div>
        </div>
        <div class="inspector"></div>
      </div>`);
    const find = selector => stage.querySelector(selector);
    const scene = find('.scene'), inspector = find('.inspector'), side = find('.side');
    if (!closeup) find('.bodygrid').append(inspector);
    const buttons = [...stage.querySelectorAll('[data-index]')];
    const nodes = stage.querySelectorAll('.tracks circle');
    const lookup = find('.lookup'), query = lookup.querySelector('input');
    const tool = name => find(`[data-action="${name}"]`);
    let current = 0, source = false, split = false;

    function select(index) {
      current = index;
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
        nodes[i].classList.toggle('selected', i === index);
        nodes[i].setAttribute('r', i === index ? '4' : '5');
      });
      const item = commits[index];
      const {file, hash, author, time} = item;
      const md = file.endsWith('.md');
      const preview = full && md && !source;
      const h = messages.historyLabels;
      if (full) find('.details').innerHTML = details(index);
      const hunks = full && item.related
        ? [item, ...item.related.map(i => commits[i])].sort((a, b) => a.line - b.line)
        : [item];
      inspector.innerHTML = `
        <div class="filebar">
          ${icon('grip_v')}<b>${file}</b>
          ${full ? totals(item) : `<span class="hash">${hash}</span>`}
          <span class="spacer"></span>
          ${closeup ? `<span class="byline">${author} · ${time}</span>` : `
            ${full && md ? `<button type="button" data-action="mode" aria-pressed="${preview}">${icon('preview')}${messages.mdViews[preview ? 0 : 1]}${icon('chevron_down')}</button>` : ''}
            <button type="button" data-action="single" aria-pressed="${!split}" aria-label="${h.unified}" title="${h.unified}">${icon('unified_diff')}</button>
            <button type="button" data-action="pair" aria-pressed="${split}" aria-label="${h.split}" title="${h.split}">${icon('split_diff')}</button>`}
        </div>
        <div class="patch${preview ? ' rendered' : ''}${hunks.length > 1 ? ' multi' : ''}">${hunks.map((c, i) => patch(c, preview, split, i === 0)).join('')}</div>
        ${full ? `<div class="statusbar">${h.parents} → ${hash}<span class="spacer"></span>UTF-8</div>` : ''}`;
    }

    function search(step = false) {
      const value = query.value.trim().toLowerCase();
      const match = buttons.map((button, i) => {
        const c = commits[i];
        const hit = [messages.commitNames[i], c.hash, c.author, c.file].some(v => v.toLowerCase().includes(value));
        button.classList.toggle('muted', !hit);
        return hit ? i : -1;
      }).filter(i => i >= 0);
      lookup.querySelector('span').textContent = value ? `${match.length} / ${count}` : '';
      if (value && match.length && (step || !match.includes(current))) {
        select(match.find(i => i > current) ?? match[0]);
      }
    }
    function setSearch(open) {
      lookup.hidden = !open;
      tool('search').setAttribute('aria-expanded', String(open));
      if (open) query.focus();
      else {
        query.value = '';
        search();
        tool('search').focus({preventScroll: true});
      }
    }
    query.addEventListener('input', () => search());
    query.addEventListener('keydown', e => {
      if (e.key === 'Enter') search(true);
      if (e.key === 'Escape') setSearch(false);
    });
    stage.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-index')) return select(Number(btn.dataset.index));
      if (btn.hasAttribute('data-ref')) return select(Number(btn.dataset.ref));
      const name = btn.dataset.action;
      switch (name) {
        case 'theme': document.getElementById('toggleTheme').click(); break;
        case 'search': setSearch(lookup.hidden); break;
        case 'close': setSearch(false); break;
        case 'expand': {
          const open = btn.getAttribute('aria-expanded') !== 'true';
          btn.setAttribute('aria-expanded', String(open));
          btn.textContent = messages.historyLabels[open ? 'collapse' : 'expand'];
          inspector.querySelectorAll('.md-bullet').forEach(line => { line.hidden = !open; });
          break;
        }
        case 'side':
          btn.setAttribute('aria-pressed', String(!scene.classList.toggle('no-side')));
          break;
        case 'single': case 'pair': case 'mode':
          if (name === 'mode') source = !source;
          else split = name === 'pair';
          select(current);
          tool(name)?.focus({preventScroll: true});
      }
    });
    function translateDemo() {
      const h = messages.historyLabels;
      buttons.forEach((button, i) => {
        button.querySelector('.msg').textContent = messages.commitNames[i];
      });
      if (side) side.innerHTML = sidebar();
      for (const [name, label] of [['search',h.search],['theme',root.dataset.theme === 'dark' ? messages.light : messages.dark],['side',h.sidebar],['close',h.close]]) {
        const button = tool(name);
        button.setAttribute('aria-label', label);
        button.title = label;
      }
      query.setAttribute('aria-label', h.search);
      query.placeholder = h.search;
      localizeControls(stage);
      select(current);
      if (query.value) search();
    }
    translateDemo();
    document.addEventListener('localechange', translateDemo);
  }
  function initStages() {
    const stages = [...document.querySelectorAll('.stage')];
    if (!stages.length) return;
    if (typeof IntersectionObserver !== 'function') {
      stages.forEach(mount);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        mount(entry.target);
      }
    }, { rootMargin: '500px 0px' });
    const mountForHash = () => {
      const id = location.hash ? location.hash.slice(1) : '';
      if (!id) return;
      for (const stage of stages) {
        if (stage.dataset.mounted) continue;
        const container = stage.closest('section[id], [role="tabpanel"][id]');
        if (container?.id === id) {
          observer.unobserve(stage);
          mount(stage);
        }
      }
    };
    const hash = location.hash ? location.hash.slice(1) : '';
    for (const stage of stages) {
      const container = stage.closest('section[id], [role="tabpanel"][id]');
      const eager = stage.classList.contains('workspace')
        || Boolean(stage.closest('#desktop'))
        || (hash && container?.id === hash)
        || stage.getBoundingClientRect().top < window.innerHeight + 500;
      if (eager) mount(stage);
      else observer.observe(stage);
    }
    window.addEventListener('hashchange', mountForHash);
  }
  initStages();
})();
