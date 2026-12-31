const root = document.documentElement;
const darkScheme = window.matchMedia('(prefers-color-scheme: dark)');
const systemTheme = () => darkScheme.matches ? 'dark' : 'light';

// Manual choices last for this tab, only while the environment stays the same.
function preference(name, system) {
  try {
    const saved = JSON.parse(sessionStorage.getItem('nuonstudio_' + name));
    if (saved?.system === system) return saved.value;
    if (saved) sessionStorage.removeItem('nuonstudio_' + name);
  } catch {}
  return system;
}
function saveChoice(name, system, value = system) {
  try {
    const key = 'nuonstudio_' + name;
    if (value === system) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify({ system, value }));
  } catch {}
}
root.dataset.theme = preference('theme', systemTheme());

const locales = {};
const languageLabels = { en: 'EN', zh: '中文', ja: '日本語', ko: '한국어', de: 'DE', fr: 'FR' };
const preferencesURL = new URL(document.currentScript.src);
const supported = lang => Object.hasOwn(languageLabels, lang);
function browserLanguage() {
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  return tags.map(tag => tag.split('-')[0].toLowerCase()).find(supported) || 'en';
}
function preferredLanguage() {
  const requested = new URLSearchParams(location.search).get('lang');
  return supported(requested) ? requested : preference('lang', browserLanguage());
}
const initialLanguage = preferredLanguage();

// Load only the selected dictionary. Classic scripts work in the offline ZIP as well.
function loadLocale(lang) {
  if (!supported(lang) || lang === 'en' || locales[lang]) return Promise.resolve();
  return new Promise(resolve => {
    const script = document.createElement('script');
    script.fetchPriority = 'high';
    script.src = new URL('locales/' + lang + '.js' + preferencesURL.search, preferencesURL);
    script.onload = script.onerror = resolve;
    document.head.append(script);
  });
}
const localeReady = loadLocale(initialLanguage);

// The dictionary and deferred studio.js can arrive in either order. Keep the
// English fallback out of the first paint until the translated DOM is ready.
if (initialLanguage !== 'en') {
  root.style.visibility = 'hidden';
  const reveal = () => {
    clearTimeout(timeout);
    root.style.visibility = '';
  };
  document.addEventListener('localechange', reveal, { once: true });
  // Fail open if a script is missing or the request stalls.
  window.addEventListener('load', reveal, { once: true });
  const timeout = setTimeout(reveal, 1800);
}
