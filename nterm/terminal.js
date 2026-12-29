(() => {
  const preview = document.querySelector('.window');
  const sessions = preview.querySelector('.sessions');
  const split = preview.querySelector('.split-toggle');
  const panels = [...preview.querySelector('.panes').children];
  const logs = document.querySelector('#logs');
  const monitor = document.querySelector('#monitor');
  const compact = matchMedia('(max-width: 900px)');
  let selected = 'shell';

  function update() {
    const twoPanes = !compact.matches && split.getAttribute('aria-pressed') === 'true';
    preview.classList.toggle('split', twoPanes);
    for (const panel of panels) {
      panel.hidden = panel.id !== selected && !(panel === monitor && twoPanes);
    }
    for (const tab of sessions.children) {
      tab.setAttribute('aria-pressed', String(tab.getAttribute('aria-controls') === selected));
    }
  }

  for (const tab of sessions.children) {
    tab.addEventListener('click', () => {
      selected = tab.getAttribute('aria-controls');
      update();
    });
  }
  compact.addEventListener('change', () => {
    if (!compact.matches && selected === 'monitor') selected = 'shell';
    update();
  });
  split.addEventListener('click', () => {
    split.setAttribute('aria-pressed', String(split.getAttribute('aria-pressed') !== 'true'));
    update();
  });
  preview.querySelector('.theme-toggle').addEventListener('click', () => document.querySelector('#toggleTheme').click());

  // Static sample data. Switching tabs keeps the reader’s scroll position.
  const routes = ['/', '/assets/main.css', '/assets/app.js', '/api/posts', '/api/posts/7', '/api/tags', '/favicon.ico'];
  for (let i = 0; i < 100; i++) {
    const time = new Date(36000000 + i * 730).toISOString().slice(11, 19);
    const status = i % 17 === 6 ? '<em>404</em>' : '<b>200</b>';
    const route = routes[i % routes.length];
    logs.insertAdjacentHTML('beforeend', '<span class="muted">' + time + '</span> ' + status + ' GET ' + route + '\n');
  }
  update();

  const picker = document.querySelector('.looks-picker');
  const screenshot = document.querySelector('#looks-image');
  const altKeys = {prompt: 'termPromptAlt', cursor: 'termCursorAlt', hair: 'termHairAlt'};
  function showCapture() {
    const view = picker.querySelector('[aria-pressed=true]').dataset.view;
    const theme = document.documentElement.dataset.theme;
    const prefix = view === 'prompt' ? '' : language + '-';
    screenshot.src = './looks/' + prefix + theme + '-' + view + '.webp';
    screenshot.alt = messages[altKeys[view]];
  }
  for (const choice of picker.children) {
    choice.addEventListener('click', () => {
      for (const button of picker.children) {
        button.setAttribute('aria-pressed', String(button === choice));
      }
      showCapture();
    });
  }
  document.addEventListener('localechange', showCapture);
  new MutationObserver(showCapture).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  showCapture();
  picker.hidden = false;
})();
