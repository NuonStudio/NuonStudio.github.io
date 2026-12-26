window.createM5Simulator = (names, onChange) => {
  const lcd = document.querySelector('.lcd');
  const modeBar = lcd.querySelector('.modes');
  const modes = modeBar.querySelectorAll('button');
  const dashboard = lcd.querySelector('.dashboard');
  const nodes = lcd.querySelector('.nodes');
  const visual = lcd.querySelector('.visual');
  const ctx = visual.querySelector('canvas').getContext('2d', { alpha: false });
  ctx.scale(3, 3);
  const key = document.querySelector('#m5-key');
  const playback = document.querySelector('#run-demo');
  const hints = document.querySelector('#scene-hint');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const control = createM5Control(dashboard, manual);
  const devices = createNodeList(nodes, manual);
  let scene = 0, playing = !reduced.matches, visible = false;
  let timer, frame, last, elapsed = 0, speed = 1, step = 0;

  function paint() {
    if (scene === 4) drawM5Motion(ctx, elapsed, playing, speed);
    // Match the two steady-state signal tests, independently of manual dial input.
    if (scene === 1 || scene === 2) drawM5Signals(ctx, elapsed, scene, 45, false);
  }

  function animate(now) {
    elapsed += Math.max(0, now - last) * speed / 1000;
    last = now;
    paint();
    frame = requestAnimationFrame(animate);
  }

  function schedule() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    playback.dataset.playing = String(playing);
    paint();
    if (!playing || !visible || document.hidden) return;
    if (scene === 0) {
      timer = setTimeout(function tick() {
        step = control.step(step);
        timer = setTimeout(tick, step ? 700 : 600);
      }, step ? 700 : 600);
    } else if (scene === 3) {
      timer = setTimeout(function scroll() {
        devices.next();
        timer = setTimeout(scroll, 80);
      }, 600);
    } else {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function manual() {
    playing = false;
    step = 0;
    schedule();
  }

  function playPause() {
    playing = !playing;
    if (!playing && scene === 0) control.finish();
    schedule();
  }

  function choose(index, metric) {
    const next = (index + names.length) % names.length;
    const signals = next === 1 || next === 2;
    const subpage = signals && (scene === 1 || scene === 2);
    if (scene !== next && !subpage) {
      if (scene === 0) control.finish();
      playing = !reduced.matches;
      elapsed = step = 0;
      speed = 1;
    }
    scene = next;
    const tab = [0, 1, 1, 2, 3][scene];
    modeBar.style.setProperty('--tab', tab);
    modes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === tab)));
    dashboard.hidden = scene !== 0;
    nodes.hidden = scene !== 3;
    visual.hidden = !(signals || scene === 4);
    describeScene();
    document.querySelector('#scene-name').textContent = names[scene];
    schedule();
    onChange(scene, metric);
  }

  function describeScene() {
    const action = messages.actions[scene];
    key.querySelector('.sr-only').textContent = messages.m5Button.replace('{action}', action);
    visual.setAttribute('aria-label', scene === 4 ? messages.changeSpeed : action);
    hints.textContent = messages.hints[scene];
  }

  document.addEventListener('localechange', describeScene);

  function changeSignal() {
    choose(scene === 1 ? 2 : 1);
  }

  modes.forEach((button, i) => button.addEventListener('click', () => {
    if (i === 1 && (scene === 1 || scene === 2)) changeSignal();
    else choose([0, 1, 3, 4][i]);
  }));
  key.addEventListener('click', () => {
    if (scene === 0) control.advance();
    else if (scene === 3) devices.advance();
    else if (scene === 4) playPause();
    else changeSignal();
  });
  visual.addEventListener('click', () => {
    if (scene === 4) {
      speed = speed === 2 ? .5 : speed * 2;
      paint();
    } else changeSignal();
  });
  document.querySelector('#next-scene').addEventListener('click', () => choose(scene + 1));
  document.querySelector('#previous-scene').addEventListener('click', () => choose(scene - 1));
  document.querySelector('#reset-demo').addEventListener('click', () => {
    elapsed = 0;
    speed = 1;
    if (scene === 0) control.reset();
    if (scene === 3) devices.reset();
    manual();
  });
  playback.addEventListener('click', playPause);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      control.finish();
      manual();
    }
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(lcd);
  return choose;
};

function createNodeList(container, manual) {
  const list = container.querySelector('.node-list');
  const counter = container.querySelector('.node-header span');
  const count = 1000;
  let selected = 0, top = 0;
  const rows = Array.from({length: 4}, (_, i) => {
    const row = document.createElement('div');
    row.id = 'node-row-' + i;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-setsize', count);
    row.innerHTML = '<i></i><span></span><span></span>';
    list.append(row);
    return row;
  });

  function show(index, start = index) {
    selected = Math.min(count - 1, Math.max(0, index));
    top = Math.min(count - rows.length, Math.max(0, start));
    counter.textContent = (selected + 1) + '/' + count;
    rows.forEach((row, i) => {
      const n = top + i;
      row.classList.toggle('warning', n % 7 === 0);
      row.children[1].textContent = 'Node #' + String(n).padStart(4, '0');
      row.children[2].textContent = (21 + (n * 37 % 420) / 10).toFixed(1) + ' C';
      row.setAttribute('aria-posinset', n + 1);
      row.setAttribute('aria-selected', String(n === selected));
      if (n === selected) list.setAttribute('aria-activedescendant', row.id);
    });
  }

  let drag;
  list.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    manual();
    const option = event.target.closest('[role=option]');
    drag = { y: event.clientY, top, index: rows.indexOf(option), moved: false };
    list.setPointerCapture(event.pointerId);
  });
  list.addEventListener('pointermove', event => {
    if (!drag || !list.hasPointerCapture(event.pointerId)) return;
    const delta = Math.round((drag.y - event.clientY) * rows.length / list.getBoundingClientRect().height);
    if (delta) drag.moved = true;
    if (drag.moved) show(drag.top + delta);
  });
  list.addEventListener('pointerup', () => {
    if (drag && !drag.moved && drag.index >= 0) show(top + drag.index, top);
    drag = null;
  });
  list.addEventListener('lostpointercapture', () => { drag = null; });
  list.addEventListener('wheel', event => {
    if (!event.deltaY) return;
    event.preventDefault();
    manual();
    const delta = event.deltaMode ? event.deltaY : event.deltaY / 24;
    show(selected + Math.sign(delta) * Math.ceil(Math.abs(delta)));
  }, {passive: false});
  list.addEventListener('keydown', event => {
    const index = {ArrowUp: selected - 1, ArrowDown: selected + 1, Home: 0, End: count - 1,
      PageDown: selected + 4, PageUp: selected - 4}[event.key];
    if (index === undefined) return;
    event.preventDefault();
    manual();
    show(index);
  });
  show(0);
  return {
    reset: () => show(0),
    next: () => show((selected + 1) % count),
    advance() { manual(); show(selected + 3); }
  };
}
