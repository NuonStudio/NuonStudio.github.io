window.createM5Control = (screen, manual) => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const ticks = Array.from({ length: 13 }, (_, i) =>
    `<circle cx="50" r="${i % 3 ? .8 : 1.2}" transform="rotate(${135 + 22.5 * i})"/>`
  ).join('');
  const arc = 'M-29 29 A41 41 0 1 1 29 29';

  screen.innerHTML = `
      <div class="gauge" role="slider" tabindex="0" data-aria="temperature" aria-valuemin="15" aria-valuemax="95">
        <svg viewBox="-61 -55 122 107" aria-hidden="true">
          <defs>
            <linearGradient id="m5-scale" x1="0" y1=".6" x2="1" y2=".4">
              <stop stop-color="#2199ff"/>
              <stop offset=".32" stop-color="#10e1c5"/>
              <stop offset=".68" stop-color="#ffc443"/>
              <stop offset="1" stop-color="#ff572b"/>
            </linearGradient>
          </defs>
          <g fill="#4adfb6">
            <circle cx="-57" cy="-49" r="1.5"/>
            <text x="-53" y="-46" font-size="8" font-weight="600">TEMP</text>
          </g>
          <g fill="#8c8c96">${ticks}</g>
          <path d="${arc}" stroke-width="10" stroke="#27272d"/>
          <path class="level" d="${arc}" pathLength="100" stroke-dasharray="100" stroke-width="10" stroke="url(#m5-scale)"/>
          <circle class="tip" cx="41" r="2.4" fill="white"/>
          <g text-anchor="middle">
            <text class="reading" y="3" fill="#fafafa"></text>
            <text y="18" font-size="10" fill="#a1a1aa">DEG C</text>
          </g>
        </svg>
      </div>
      <div class="settings">
        <button class="setpoint" type="button">SET <b></b></button>
        <div class="toggles">
          <button role="switch" type="button">Heater<i></i></button>
          <button role="switch" type="button">Fan<i></i></button>
        </div>
      </div>`;

  localizeControls(screen);
  const dial = screen.querySelector('.gauge');
  const svg = dial.querySelector('svg');
  const level = dial.querySelector('.level');
  const tip = dial.querySelector('.tip');
  const reading = dial.querySelector('.reading');
  const set = screen.querySelector('.setpoint');
  const value = set.querySelector('b');
  const switches = screen.querySelectorAll('[role="switch"]');
  let current = 64, target = 64, frame;

  function draw(temp) {
    current = temp;
    const fraction = (temp - 15) / 80;
    level.setAttribute('stroke-dashoffset', 100 * (1 - fraction));
    tip.setAttribute('transform', `rotate(${135 + 270 * fraction})`);
    reading.textContent = Math.round(temp);
  }

  function adjust(temp, immediate = false) {
    target = Math.max(15, Math.min(95, Math.round(temp)));
    value.textContent = target + ' C';
    dial.setAttribute('aria-valuenow', target);
    cancelAnimationFrame(frame);
    if (immediate || reducedMotion.matches || current === target) return draw(target);
    const start = performance.now();
    const from = current;
    function animate(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 490));
      draw(target + (from - target) * (1 - t) ** 3 * (1 + 3 * t));
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  function toggle(button) {
    button.setAttribute('aria-checked', String(button.getAttribute('aria-checked') !== 'true'));
  }

  const sequence = [88, 24, 78, 32, 92, 20];

  function advance() {
    manual();
    adjust(target >= 85 ? 25 : target + 10);
  }

  function reset() {
    adjust(64);
    switches.forEach(button => button.setAttribute('aria-checked', 'true'));
  }

  function pointDial(event, dragging) {
    // The dial receives local offsets after the browser undoes the case's 3D tilt.
    const point = new DOMPoint(event.offsetX, event.offsetY).matrixTransform(svg.getCTM().inverse());
    if (Math.hypot(point.x, point.y) < 12) return;
    const angle = Math.atan2(point.x, -point.y) * 180 / Math.PI;
    adjust(55 + angle * 80 / 270, dragging);
  }
  let press;
  dial.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    manual();
    press = { x: event.clientX, y: event.clientY };
    dial.setPointerCapture(event.pointerId);
    pointDial(event, false);
  });
  dial.addEventListener('pointermove', event => {
    if (!dial.hasPointerCapture(event.pointerId)) return;
    // A little finger movement during a tap shouldn't cancel the sweep.
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 4) return;
    press = null;
    pointDial(event, true);
  });
  dial.addEventListener('keydown', event => {
    const temp = { ArrowUp: target + 1, ArrowRight: target + 1, ArrowDown: target - 1,
      ArrowLeft: target - 1, Home: 15, End: 95, PageUp: target + 10, PageDown: target - 10 }[event.key];
    if (temp == null) return;
    event.preventDefault();
    manual();
    adjust(temp);
  });
  switches.forEach(button => button.addEventListener('click', () => { manual(); toggle(button); }));
  set.addEventListener('click', advance);

  reset();
  return {
    advance, reset,
    step(i) {
      adjust(sequence[i]);
      toggle(switches[i % 2]);
      return (i + 1) % sequence.length;
    },
    finish() {
      cancelAnimationFrame(frame);
      draw(target);
    }
  };
};
