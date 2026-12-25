const themeButton = document.querySelector('#toggleTheme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function save(name, value) {
  try { localStorage.setItem('nuonstudio_' + name, value); } catch {}
}

const title = document.querySelector('title');
const englishTitle = title.textContent;

function updateLabels() {
  const zh = root.lang === 'zh-CN';
  const dark = root.dataset.theme === 'dark';
  themeButton.setAttribute('aria-label', zh
    ? (dark ? '切换到浅色模式' : '切换到深色模式')
    : (dark ? 'Use light mode' : 'Use dark mode'));
  if (commits.length) showDiff();
  menu.setAttribute('aria-label', zh ? '导航菜单' : 'Menu');
  document.title = zh ? title.dataset.titleZh : englishTitle;
  document.querySelector('meta[name="description"]').content =
    document.querySelector(zh ? '.copy p[data-zh]' : '.copy p[data-en]').textContent;
}

document.querySelector('#toggleLang').addEventListener('click', () => {
  root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
  save('lang', root.lang === 'en' ? 'en' : 'zh');
  updateLabels();
});

themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  save('theme', root.dataset.theme);
  updateLabels();
});

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

document.addEventListener('click', event => {
  setMenu(menu.contains(event.target) && !nav.classList.contains('open'));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

// Directory URLs on Pages, explicit entry files for local previews.
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href$="/"]').forEach(link => {
    if (link.protocol === 'file:') link.href += 'index.html';
  });
}

// Sample document and code changes for the interactive commit history.
const commits = document.querySelectorAll('.history button');
const examples = [
  { file: 'review.md', en: ['Authors should sign off.', 'Authors must sign off.'], zh: ['建议由作者签字。', '必须由作者签字。'] },
  { file: 'review.md', en: ['One reviewer', 'Two reviewers'], zh: ['一人审阅', '两人审阅'] },
  { file: 'src/layout.rs', en: ['let line_height = 18;', 'let line_height = 20;'] },
  { file: 'src/text.rs', en: ['let font = Font::SERIF;', 'let font = Font::SYSTEM;'] }
];
let selected = 0;

function showDiff() {
  const sample = examples[selected];
  const [before, after] = root.lang === 'zh-CN' && sample.zh ? sample.zh : sample.en;
  document.querySelector('.diff code').textContent = sample.file;
  document.querySelector('.remove').textContent = '−  ' + before;
  document.querySelector('.add').textContent = '+  ' + after;
}

commits.forEach((button, index) => {
  button.addEventListener('click', () => {
    selected = index;
    commits.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    showDiff();
  });
});
updateLabels();
