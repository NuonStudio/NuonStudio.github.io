const themeButton = document.querySelector('#toggleTheme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const languagePicker = document.querySelector('#toggleLang');

// English page copy lives in the HTML so the site also works without JavaScript.
const pageText = Array.from(document.querySelectorAll('[data-i18n]'), element => ({
  element, key: element.dataset.i18n, original: element.innerHTML,
  links: [...element.querySelectorAll('a')]
}));
const measurements = Array.from(document.querySelectorAll('[data-number]'), element => ({
  element, number: element.dataset.number, unit: element.textContent.slice(element.dataset.number.length)
}));
let messages = locales.en;
let language = 'en';

function localizeControls(container) {
  container.querySelectorAll('[data-message]').forEach(el => {
    el.textContent = messages[el.dataset.message];
  });
  container.querySelectorAll('[data-aria]').forEach(el => {
    el.setAttribute('aria-label', messages[el.dataset.aria]);
  });
}

function formatNumber(value, digits) {
  return value.toLocaleString(root.lang, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function updateLabels() {
  const themeLabel = root.dataset.theme === 'dark' ? messages.light : messages.dark;
  themeButton.setAttribute('aria-label', themeLabel);
  document.querySelectorAll('[data-action="theme"]').forEach(button => {
    button.title = themeLabel;
    button.setAttribute('aria-label', themeLabel);
  });
  languagePicker.setAttribute('aria-label', messages.language);
  menu.setAttribute('aria-label', messages.menu);
  document.querySelectorAll('.copy-email').forEach(button => {
    button.title = messages.copy;
    button.setAttribute('aria-label', button.title);
  });
}

function translatePage(lang) {
  language = locales[lang] ? lang : 'en';
  messages = locales[language];
  root.lang = language === 'zh' ? 'zh-CN' : language;
  languagePicker.value = language;
  languagePicker.previousElementSibling.textContent = languageLabels[language];
  for (const {element, number, unit} of measurements) {
    element.textContent = formatNumber(Number(number), number.split('.')[1]?.length || 0) + unit;
  }
  for (const {element, key, original, links} of pageText) {
    const translation = language !== 'en' && messages[key];
    element.innerHTML = translation || original;
    // Localized link text keeps the original destination, attributes and icon.
    if (translation && links.length) {
      element.querySelectorAll('a').forEach((placeholder, index) => {
        const link = links[index].cloneNode(true);
        link.firstChild.textContent = placeholder.textContent;
        placeholder.replaceWith(link);
      });
    }
  }
  document.querySelector('meta[name="description"]').content = document.querySelector('.copy p').textContent;
  updateLabels();
  localizeControls(document);
  document.dispatchEvent(new Event('localechange'));
}

// Keep explicit language links and offline navigation working across pages.
function updateLinks() {
  const offline = location.protocol === 'file:';
  const shareLanguage = new URLSearchParams(location.search).has('lang') ||
    (offline && language !== browserLanguage());
  document.querySelectorAll('a[href]').forEach(link => {
    if (link.protocol !== location.protocol || link.host !== location.host) return;
    if (offline && link.pathname.endsWith('/')) link.pathname += 'index.html';
    if (!shareLanguage && !link.search) return;
    const query = new URLSearchParams(link.search);
    if (shareLanguage) query.set('lang', language);
    else query.delete('lang');
    link.search = query.toString();
  });
}

let pendingLanguage;
async function changeLanguage(lang, ready = loadLocale(lang)) {
  pendingLanguage = lang;
  await ready;
  if (pendingLanguage !== lang) return;
  translatePage(lang);
  if (location.protocol !== 'file:' && new URLSearchParams(location.search).has('lang')) {
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(history.state, '', url);
  }
  updateLinks();
}

// Native selects can keep a visible focus ring after a pointer selection.
const languageLabel = languagePicker.closest('.language');
languagePicker.addEventListener('pointerdown', () => languageLabel.classList.add('pointer-focus'));
for (const event of ['keydown', 'blur']) {
  languagePicker.addEventListener(event, () => languageLabel.classList.remove('pointer-focus'));
}
languagePicker.addEventListener('change', () => {
  saveChoice('lang', browserLanguage(), languagePicker.value);
  changeLanguage(languagePicker.value);
});
window.addEventListener('languagechange', () => {
  const lang = browserLanguage();
  saveChoice('lang', lang);
  changeLanguage(lang);
});
changeLanguage(initialLanguage, localeReady);

const logoLayers = document.querySelector('.hero .art');
logoLayers?.addEventListener('click', () => {
  logoLayers.setAttribute('aria-pressed', String(logoLayers.getAttribute('aria-pressed') !== 'true'));
});

themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  saveChoice('theme', systemTheme(), root.dataset.theme);
  updateLabels();
});
darkScheme.addEventListener('change', () => {
  root.dataset.theme = systemTheme();
  saveChoice('theme', root.dataset.theme);
  updateLabels();
});

window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  root.dataset.theme = preference('theme', systemTheme());
  updateLabels();
  const lang = preferredLanguage();
  if (lang !== language) changeLanguage(lang);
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

document.querySelectorAll('.copy-email').forEach(button => {
  const address = button.previousElementSibling.querySelector('strong');
  const status = button.nextElementSibling;
  let timeout;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = messages.copied;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = messages.selected;
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { status.textContent = ''; }, 2200);
  });
});
