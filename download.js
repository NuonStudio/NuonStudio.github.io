// Only query GitHub when a visitor asks to download the app.
(() => {
  const buttons = document.querySelectorAll('a[data-release]');
  const status = document.querySelector('#download-status');
  const releases = buttons[0].href;
  const endpoint = 'https://api.github.com/repos' + buttons[0].pathname;
  let checking = false;

  function hasMacInstaller(list) {
    return list?.some(release => !release.draft && !release.prerelease &&
      release.assets.some(asset => /\.(dmg|pkg)$|(?:macos|mac|darwin).*\.zip$/i.test(asset.name)));
  }

  async function check(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (checking) return;
    checking = true;
    buttons.forEach(link => link.setAttribute('aria-busy', 'true'));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(endpoint, {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      if (!response.ok && response.status !== 404) throw new Error('Release check failed');
      const result = response.ok ? await response.json() : null;
      if (hasMacInstaller(result)) {
        status.hidden = true;
        location.assign(releases);
        return;
      }
      status.dataset.message = 'downloadPending';
      status.textContent = messages[status.dataset.message];
    } catch {
      // Keep a direct path to the release list when the API is offline or rate limited.
      const explanation = document.createElement('span');
      explanation.dataset.message = 'downloadError';
      explanation.textContent = messages.downloadError;
      const direct = document.createElement('a');
      direct.href = releases;
      direct.textContent = 'GitHub Releases ↗';
      status.removeAttribute('data-message');
      status.replaceChildren(explanation, ' ', direct);
    } finally {
      clearTimeout(timer);
      checking = false;
      buttons.forEach(link => link.removeAttribute('aria-busy'));
    }
    status.hidden = false;
    status.focus({preventScroll: true});
    const bounds = status.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight) status.scrollIntoView({block: 'center'});
  }
  buttons.forEach(link => link.addEventListener('click', check));
})();
