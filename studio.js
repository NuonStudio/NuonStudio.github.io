const themeButton = document.querySelector('#toggleTheme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const languagePicker = document.querySelector('#toggleLang');

// Keep the direct product links available without JavaScript.
const productLinks = nav.querySelectorAll('[data-product]');
const products = document.createElement('div');
products.className = 'products';
const productAssets = new URL('assets/', document.currentScript.src);
products.innerHTML = `
  <button type="button" aria-expanded="false" aria-controls="product-list" data-i18n="products">Products</button>
  <div id="product-list" hidden>
    <ul>
      <li class="upcoming">
        <img src="${productAssets}nread.svg" width="36" height="36" alt="">
        <div><strong>nRead</strong><small data-i18n="readerDescription">Reading app</small></div>
        <span data-i18n="comingSoon">Coming soon</span>
      </li>
    </ul>
  </div>`;
productLinks[0].before(products);
for (const link of productLinks) {
  const terminal = link.dataset.product === 'nterm';
  const item = document.createElement('li');
  const name = link.textContent;
  const description = terminal
    ? '<span data-i18n="termDescription">Free native terminal</span>'
    : '<span data-i18n="gitDescription">Native Git client</span>';
  link.innerHTML = `
    <img class="${terminal ? 'terminal-icon' : ''}" src="${productAssets}${name.toLowerCase()}.svg" width="36" height="36" alt="">
    <div><strong>${name}</strong><small>${description}</small></div>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`;
  item.append(link);
  products.querySelector('.upcoming').before(item);
}
const productButton = products.querySelector('button');
const productList = products.querySelector('#product-list');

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
  const metaDescription = document.querySelector('meta[name="description"]');
  const leadCopy = document.querySelector('main:not(.catalog) .copy p');
  if (metaDescription && leadCopy) metaDescription.content = leadCopy.textContent;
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
  setMenu(false);
  saveChoice('lang', browserLanguage(), languagePicker.value);
  changeLanguage(languagePicker.value);
});
window.addEventListener('languagechange', () => {
  const lang = browserLanguage();
  saveChoice('lang', lang);
  changeLanguage(lang);
});
const pageTranslated = changeLanguage(initialLanguage, localeReady);

// Keep saved homepage links working after the product and its heading changed names.
if (document.getElementById('ngit')) {
  const redirectGitSection = () => {
    if (location.hash !== '#gitui' && location.hash !== '#gitui-title') return;
    const target = document.getElementById(location.hash.slice(1).replace('gitui', 'ngit'));
    if (!target) return;
    history.replaceState(history.state, '', '#' + target.id);
    target.scrollIntoView();
  };
  pageTranslated.then(redirectGitSection);
  window.addEventListener('hashchange', redirectGitSection);
}

const copyright = document.querySelector('footer > span');
const currentYear = new Date().getFullYear();
if (copyright && currentYear > 2026) {
  copyright.textContent = copyright.textContent.replace('2026', '2026–' + currentYear);
}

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
  if (!open) setProducts(false);
  if (nav.classList.contains('open') === open) return;
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

function setProducts(open) {
  if (productList.hidden === !open) return;
  productButton.setAttribute('aria-expanded', String(open));
  productList.hidden = !open;
}

menu.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus();
});
productButton.addEventListener('click', () => setProducts(productList.hidden));
document.addEventListener('click', event => {
  if (menu.contains(event.target)) return;
  if (!products.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  else if (!products.contains(event.target)) setProducts(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!productList.hidden) {
    setProducts(false);
    productButton.focus();
  } else if (nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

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
