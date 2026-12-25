const root = document.documentElement;
function preference(name, fallback) {
  try { return localStorage.getItem('nuonstudio_' + name) || fallback; }
  catch { return fallback; }
}
root.dataset.theme = preference('theme', 'dark');
const browserLang = navigator.language.startsWith('zh') ? 'zh' : 'en';
root.lang = preference('lang', browserLang) === 'zh' ? 'zh-CN' : 'en';
