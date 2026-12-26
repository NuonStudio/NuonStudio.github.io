(() => {
  const panel = document.querySelector('.thermostat');
  if (!panel) return;

  panel.innerHTML = `
    <svg class="dial" viewBox="-250 -150 500 300" aria-hidden="true">
      <defs>
        <linearGradient id="temperature-arc">
          <stop stop-color="#416fff"/>
          <stop offset=".55" stop-color="#47d4ff"/>
          <stop offset="1" stop-color="#a5faf6"/>
        </linearGradient>
      </defs>
      <g stroke-linecap="butt">
        <path d="M-82 82a116 116 0 1 1 164 0" pathLength="56.2" stroke="#7197b6" stroke-width="7" stroke-dasharray=".15 .85"/>
        <path d="M-82 82a116 116 0 1 1 164 0" pathLength="56.2" stroke="#d0e5ff" stroke-width="12" stroke-dasharray=".2 7.8"/>
      </g>
      <g stroke-width="6">
        <path d="M-72 72a101.82 101.82 0 1 1 144 0" stroke="#1f364b"/>
        <path class="level" d="M-72 72a101.82 101.82 0 1 1 144 0" pathLength="100" stroke="url(#temperature-arc)" stroke-dasharray="100"/>
      </g>
      <circle cy="-102" r="7" fill="white" stroke="#83deff" stroke-width="3"/>
      <path d="M-9 78C-21 54 3 59 15 49Q19 82-6 78M-16 86 4 66" stroke="#74e8d7" stroke-width="3.5"/>
    </svg>
    <div class="setpoint"><span data-message="setTemperature"></span></div>
    <output><span></span><small>°C</small></output>
    <button type="button">
      <span data-message="lower"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg>
    </button>
    <button type="button">
      <span data-message="raiseTemp"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16"/></svg>
    </button>`;

  localizeControls(panel);
  const [lower, raise] = panel.querySelectorAll('button');
  const value = panel.querySelector('output span');
  const arc = panel.querySelector('.level');
  const pointer = panel.querySelector('circle');
  const min = 16, max = 30;
  let temperature;

  function setTemperature(next) {
    if (next < min || next > max) return;
    temperature = next;
    const fraction = (temperature - min) / (max - min);
    value.textContent = formatNumber(temperature, 1);
    arc.setAttribute('stroke-dashoffset', 100 * (1 - fraction));
    pointer.setAttribute('transform', `rotate(${270 * fraction - 135})`);
    lower.setAttribute('aria-disabled', String(temperature === min));
    raise.setAttribute('aria-disabled', String(temperature === max));
  }

  lower.addEventListener('click', () => setTemperature(temperature - .5));
  raise.addEventListener('click', () => setTemperature(temperature + .5));
  document.addEventListener('localechange', () => setTemperature(temperature));
  setTemperature(24);
})();
