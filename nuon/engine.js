const devices = Array.from(document.querySelectorAll('.devices [role="tab"]'));

const pronunciation = document.getElementById('nuon-pronunciation');
const pronunciationButtons = document.querySelectorAll('.play-pronunciation');
const pronunciationStatus = document.getElementById('pronunciation-status');
let pronunciationTimeout;

function labelPronunciation() {
  const ipa = document.querySelector('.pronunciation [lang="en-fonipa"]').textContent;
  pronunciationButtons.forEach(button => {
    button.title = `${button.getAttribute('aria-label')} · New On ${ipa}`;
  });
}
labelPronunciation();
document.addEventListener('localechange', labelPronunciation);

for (const event of ['playing', 'pause', 'ended', 'error']) {
  pronunciation.addEventListener(event, () => {
    pronunciationButtons.forEach(button => button.classList.toggle('playing', event === 'playing'));
  });
}
pronunciationButtons.forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    clearTimeout(pronunciationTimeout);
    pronunciationStatus.textContent = '';
    try {
      if (pronunciation.error) pronunciation.load();
      pronunciation.currentTime = 0;
      await pronunciation.play();
    } catch (error) {
      if (error.name === 'AbortError') return;
      pronunciationStatus.textContent = messages.nuonAudioError;
      pronunciationTimeout = setTimeout(() => pronunciationStatus.textContent = '', 3200);
    }
  });
});

const expandTests = document.getElementById('expand-tests');
const results = document.getElementById('results');
function showTests(open) {
  results.hidden = !open;
  expandTests.setAttribute('aria-expanded', String(open));
}
function linkedTest() {
  return location.hash === '#impact' || location.hash === '#results';
}
expandTests.hidden = false;
showTests(linkedTest());
expandTests.addEventListener('click', () => {
  showTests(results.hidden);
  if (!results.hidden) {
    results.scrollIntoView({ block: 'start' });
  } else if (linkedTest()) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
});
// The translated link is replaced whenever the language changes.
document.getElementById('m5stack').addEventListener('click', event => {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.target.closest('a')?.hash !== '#impact') return;
  showTests(true);
  // Also handle repeated activations when the URL already ends in this fragment.
  if (location.hash === '#impact') {
    event.preventDefault();
    const answer = document.getElementById('impact');
    answer.focus({ preventScroll: true });
    answer.scrollIntoView({ block: 'start' });
  }
});
window.addEventListener('hashchange', () => {
  if (linkedTest() && results.hidden) {
    showTests(true);
    document.querySelector(location.hash).scrollIntoView();
  }
});

function activateDevice(selected) {
  for (const tab of devices) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
}

devices.forEach((tab, index) => {
  tab.addEventListener('click', () => activateDevice(tab));
  tab.addEventListener('keydown', event => {
    const next = {
      ArrowRight: (index + 1) % devices.length,
      ArrowLeft: (index - 1 + devices.length) % devices.length,
      Home: 0,
      End: devices.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    devices[next].focus();
    activateDevice(devices[next]);
  });
});
