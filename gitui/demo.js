// The homepage and both product views share one sample repository.
(() => {
  const icons = {
    chevron_down: '<path d="M6 9 L12 15 L18 9"/>',
    chevron_right: '<path d="M9 6 L15 12 L9 18"/>',
    document: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2 L14 8 L20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>',
    fetch: '<path d="M4 13.9A6.5 6.5 0 1 1 15.7 7h1.8a4.2 4.2 0 0 1 2.2 7.8"/><line x1="12" y1="11" x2="12" y2="20"/><path d="M8.5 16.5 L12 20 L15.5 16.5"/>',
    files: '<path d="M3 5h7l2 3h9v12H3z"/><line x1="9" y1="8" x2="9" y2="20"/>',
    folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    folder_open: '<path d="m6 14.5 1.5-2.9A2 2 0 0 1 9.24 10.5H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    grip_v: '<circle cx="2" cy="2" r="1" fill="currentColor"/><circle cx="6" cy="2" r="1" fill="currentColor"/><circle cx="2" cy="7" r="1" fill="currentColor"/><circle cx="6" cy="7" r="1" fill="currentColor"/><circle cx="2" cy="12" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/>',
    layout_vertical: '<rect x="2" y="2" width="12" height="12" rx="1.5"/><line x1="2" y1="8" x2="14" y2="8"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    more_horizontal: '<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
    pencil: '<line x1="12" y1="20" x2="21" y2="20"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    pop: '<path d="M22 12 L16 12 L14 15 L10 15 L8 12 L2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="12" y1="15" x2="12" y2="5"/><path d="M9 8 L12 5 L15 8"/>',
    pull: '<line x1="12" y1="3" x2="12" y2="15"/><path d="M6 9 L12 15 L18 9"/><line x1="6" y1="21" x2="18" y2="21"/>',
    push: '<line x1="12" y1="21" x2="12" y2="9"/><path d="M18 15 L12 9 L6 15"/><line x1="6" y1="3" x2="18" y2="3"/>',
    refresh: '<path d="M23 4 L23 10 L17 10"/><path d="M1 20 L1 14 L7 14"/><path d="M3.51 9a9 9 0 0 1 14.86-3.36L23 10"/><path d="M20.49 15a9 9 0 0 1-14.86 3.36L1 14"/>',
    repo_home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/>',
    sparkles: '<path d="M10 3.5 L12.1 8.9 L17.5 11 L12.1 13.1 L10 18.5 L7.9 13.1 L2.5 11 L7.9 8.9 Z"/><line x1="19" y1="15.5" x2="19" y2="20.5"/><line x1="16.5" y1="18" x2="21.5" y2="18"/>',
    split_diff: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/>',
    stash: '<path d="M22 12 L16 12 L14 15 L10 15 L8 12 L2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/>',
    terminal: '<path d="M4 17 L10 11 L4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    terminal_panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7.5 14.5 L10.5 11.8 L7.5 9.1"/><line x1="12.5" y1="14.8" x2="16.8" y2="14.8"/>',
    unified_diff: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/>',
    wrap_text: '<path d="M3 5h18M3 10h14a4 4 0 0 1 0 8h-6m3-3-3 3 3 3M3 15h4M3 20h4"/>',
  };

  function icon(name) {
    const box = name === 'grip_v' ? '0 0 8 14' : name === 'layout_vertical' ? '0 0 16 16' : '0 0 24 24';
    return `<svg aria-hidden="true" class="ic ${name}" viewBox="${box}">${icons[name]}</svg>`;
  }

  // The brackets mark the part of each line that changed.
  const commits = [
    {
      title: ['Update forecast', '更新用户预测'], file: 'forecast.md', hash: 'fe917c1',
      author: 'Mia Chen', time: '14:32', line: 18, stats: [1, 1, 1],
      en: ['## Launch plan', 'Projected users: [10,000]', 'Projected users: [100,000]'],
      zh: ['## 上线计划', '预计用户数：[10,000]', '预计用户数：[100,000]']
    },
    {
      title: ['Merge review updates', '合并审阅流程更新'], file: 'review.md', hash: '54c9af2',
      author: 'Noah Lee', time: '11:06', line: 12, stats: [4, 38, 12],
      en: ['## Drafts', '[1 reviewer] required', '[2 reviewers] required'],
      zh: ['## 初稿', '[一]人审阅', '[两]人审阅']
    },
    {
      title: ['Set review deadline', '设定审阅期限'], file: 'review.md', hash: 'c5b2f43',
      author: 'Mia Chen', time: '10:14', line: 9, stats: [1, 6, 2],
      en: ['## Feedback', 'Reply within [3] days.', 'Reply within [2] days.'],
      zh: ['## 反馈', '[3] 天内回复。', '[2] 天内回复。']
    },
    {
      title: ['Refine line spacing', '微调行距'], file: 'styles.css', hash: '88e71bd',
      author: 'Alex Park', time: '10:02', line: 32, stats: [2, 8, 5],
      en: ['.article {', 'line-height: [1.5];', 'line-height: [1.6];']
    },
    {
      title: ['Use the system font', '使用系统字体'], file: 'styles.css', hash: '0d601a9',
      author: 'Alex Park', time: '09:31', line: 31, stats: [3, 14, 11],
      en: ['.article {', 'font-family: [serif];', 'font-family: [system-ui];']
    },
    {
      title: ['Clarify who can edit', '明确编辑权限'], file: 'review.md', hash: 'b4e52fc',
      author: 'Noah Lee', time: '09:12', line: 6, stats: [1, 5, 1],
      en: ['## Access', '[Anyone] can edit.', '[Authors] can edit.'],
      zh: ['## 权限', '[所有人]可编辑。', '[作者]可编辑。']
    },
    {
      title: ['Keep drafts private', '将草稿设为私密'], file: 'drafts.toml', hash: '38ed41b',
      author: 'Mia Chen', time: '08:50', line: 3, stats: [1, 1, 1],
      en: ['[drafts]', 'public = [true]', 'public = [false]']
    },
    {
      title: ['Merge design updates', '合并设计更新'], file: 'theme.css', hash: 'f709283',
      author: 'Alex Park', time: '08:31', line: 24, stats: [6, 82, 37],
      en: [':root {', '--ink: [#000000];', '--ink: [#13151f];']
    },
    {
      title: ['Adjust page margins', '调整页边距'], file: 'theme.css', hash: 'c431eda',
      author: 'Mia Chen', time: '08:14', line: 42, stats: [2, 9, 4],
      en: ['.page {', 'margin: [16px];', 'margin: [24px];']
    },
    {
      title: ['Update release notes', '更新发布说明'], file: 'CHANGELOG.md', hash: '1adf9bc',
      author: 'Noah Lee', time: '08:01', line: 2, stats: [1, 19, 2],
      en: ['# Changelog', '## Release [1.2]', '## Release [1.3]'],
      zh: ['# 更新日志', '## 发布版本 [1.2]', '## 发布版本 [1.3]']
    }
  ];

  function bilingual(en, zh) {
    return zh ? `<span data-en>${en}</span><span data-zh>${zh}</span>` : `<span>${en}</span>`;
  }

  function patch(line, en, zh) {
    const highlight = text => text.replace(/\[(.*?)\]/, '<mark>$1</mark>');
    const row = (type, number, sign, text) =>
      `<div class="${type}"><i>${number}</i><b>${sign}</b>${text}</div>`;
    return row('context', line - 1, '', bilingual(en[0], zh?.[0])) +
      row('minusline', line, '−', bilingual(highlight(en[1]), zh && highlight(zh[1]))) +
      row('plusline', line, '+', bilingual(highlight(en[2]), zh && highlight(zh[2])));
  }

  const refs = {
    0: '<span class="ref">main</span><span class="ref remote">origin/main</span>',
    2: '<span class="ref topic">review</span>',
    4: '<span class="ref remote">typography</span>'
  };

  function commitRow({ title, hash, author, stats }, index) {
    const [files, added, removed] = stats;
    return `<button type="button" class="cols">
      <span class="node" aria-hidden="true"></span>
      <span class="subject">${refs[index] || ''}<span class="msg">${bilingual(...title)}</span></span>
      <span class="stat">
        <span>${files} ${bilingual(files === 1 ? 'file' : 'files', '个文件')}</span>
        <span class="pos">+${added}</span><span class="neg">−${removed}</span>
      </span>
      <span class="sha">${hash}</span><span class="author">${author}</span>
    </button>`;
  }

  function mount(stage) {
    const workspace = stage.classList.contains('workspace');
    const closeup = stage.classList.contains('closeup');
    const count = workspace ? commits.length : closeup ? 6 : 7;
    const rows = commits.slice(0, count).map(commitRow).join('');

    stage.insertAdjacentHTML('afterbegin', `
      <div class="scene">
        <div class="native">
          <div class="toolbar" aria-hidden="true">
            <div class="connect"><svg viewBox="0 0 24 16"><path d="M11.5 13H3V2h15v2" stroke-width="1.5"/><circle cx="17" cy="7" r="2.3" fill="currentColor" stroke="none"/><path d="M12 14q0-7 10-2.7V14Z" fill="currentColor" stroke="none"/></svg></div>
            ${icon('folder_open')}<i></i>${icon('pull')}${icon('chevron_down')}${icon('push')}${icon('chevron_down')}${icon('fetch')}<i class="wide"></i>${icon('stash')}${icon('pop')}<i></i>${icon('refresh')}${icon('terminal')}
            <div class="ai">${icon('sparkles')} AI ${icon('chevron_down')}</div>
            <div class="spacer"></div>${icon('search')}${icon('sun')}${icon('moon')}${icon('sidebar')}${icon('files')}${icon('terminal_panel')}${icon('layout_vertical')}<b>Pro</b>${icon('settings')}${icon('more_horizontal')}
          </div>
          <div class="bodygrid">
            ${workspace ? `<aside class="side" aria-hidden="true">
              <strong>Studio</strong>
              <div class="sidehead">${icon('chevron_down')}<span data-en>Local branches</span><span data-zh>本地分支</span><b>3</b></div>
              <div class="branch chosen"><i></i>main</div>
              <div class="branch"><i></i>review</div>
              <div class="branch"><i></i>typography</div>
              <div class="sidehead">${icon('chevron_right')}<span data-en>Submodules</span><span data-zh>子模块</span><b>0</b></div>
              <div class="sidehead">${icon('chevron_down')}<span data-en>Remote</span><span data-zh>远程</span><b>1</b></div>
              <div class="origin">${icon('chevron_right')}${icon('folder')} origin</div>
              <div class="spacer"></div>
              <div class="repos">
                <div class="sidehead"><span data-en>Repositories</span><span data-zh>仓库</span></div>
                <div class="current">${icon('repo_home')} Studio</div>
                <div>${icon('repo_home')} Website</div>
                <div>${icon('repo_home')} Design</div>
              </div>
            </aside>` : ''}
            <div class="pane">
              <div class="cols labels" aria-hidden="true"><span>${icon('grip_v')}</span><span><span data-en>Description</span><span data-zh>描述</span></span>
                  <span class="stat"><span data-en>Changes</span><span data-zh>变更</span></span>
                  <span class="sha"><span data-en>Commit</span><span data-zh>提交</span></span>
                  <span class="author"><span data-en>Author</span><span data-zh>作者</span></span></div>
              <div class="records">
                <svg class="tracks" aria-hidden="true" viewBox="0 0 76 280" preserveAspectRatio="none">
                  <g stroke-width="1.8">
                    <path stroke="var(--lane2)" d="M18 42C18 57 35 54 35 70V154C35 170 18 166 18 182M18 210C18 224 35 222 35 238S18 250 18 266"/>
                    <path stroke="var(--lane3)" d="M35 70C35 88 52 84 52 100V126C52 151 35 150 35 154"/>
                    <path stroke="var(--lane)" d="M18 14V280"/>
                  </g>
                </svg>
                ${rows}
              </div>
            </div>
          </div>
        </div>
        <div class="inspector" aria-live="polite" aria-atomic="true"></div>
      </div>
    `);

    const buttons = stage.querySelectorAll('.records button');
    const inspector = stage.querySelector('.inspector');
    if (!closeup) stage.querySelector('.pane').append(inspector);

    function select(index) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      const { file, hash, author, time, line, en, zh } = commits[index];
      inspector.innerHTML = `
        <div class="filebar">
          ${icon('document')} <span>${file}</span><span class="hash">${hash}</span>
          <div class="spacer"></div>
          ${closeup ? `<span class="byline">${author} · ${time}</span>` :
            icon('wrap_text') + icon('unified_diff') + icon('split_diff')}
        </div>
        <div class="patch">${patch(line, en, zh)}</div>`;
    }
    buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
    select(0);
  }

  document.querySelectorAll('.stage').forEach(mount);
  const readme = document.querySelector('.readme-demo .filebar');
  if (readme) {
    readme.insertAdjacentHTML('afterbegin', icon('document'));
    readme.insertAdjacentHTML('beforeend', `<div class="spacer"></div>${icon('pencil')}${icon('split_diff')}`);
  }
})();
