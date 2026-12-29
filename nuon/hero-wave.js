(() => {
  const hero = document.querySelector('.product-hero');
  const layers = hero?.querySelector('.layers');
  const stack = layers?.querySelector('.stack');
  if (!stack || !window.IntersectionObserver) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'hero-wave';
  layers.prepend(canvas);
  layers.classList.add('has-wave');

  // Work in plate units so the waves keep the same scale on phones and desktops.
  const width = 328 * 3, height = 328 * 1.8;
  const strength = .85;
  const turn = 2 * Math.PI;
  const clamp = n => Math.max(0, Math.min(1, n));
  const signed = n => Math.max(-1, Math.min(1, n));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let colors, dark, visible = false;
  let frame = 0, last = 0, touchRelease, time = 0;
  let pointerX = 0, pointerY = 0, inside = 0;
  let x = 0, y = 0, influence = 0;
  let wakeUntil = 0;
  let projection;

  // Seed once so faint particles drift smoothly without flickering.
  let seed = 72;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  const particles = Array.from({ length: 102 }, () => ({
    x: (random() - .5) * width, y: (random() - .5) * height,
    depth: random(), phase: random() * turn
  }));

  function dot(cx, cy, radius, color, opacity) {
    ctx.globalAlpha = opacity * strength;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, turn);
    ctx.fill();
  }

  function glow(cx, cy, color) {
    const radius = 2.55;
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 5);
    halo.addColorStop(0, color + 'b0');
    halo.addColorStop(.3, color + '32');
    halo.addColorStop(1, color + '00');
    dot(cx, cy, radius * 5, halo, .98 * .74);
    dot(cx, cy, radius, color, .98);
    if (dark) dot(cx, cy, radius * .57, '#edfaff', .98);
  }

  function dust(panX, panY) {
    for (const p of particles) {
      const t = time * (.16 + .12 * p.depth) + p.phase;
      const px = p.x + 15 * Math.cos(t) + panX * 18 * p.depth;
      const py = p.y + 11 * Math.sin(t) + panY * 16 * p.depth;
      const dx = x - px, dy = y - py;
      const near = influence * clamp(1 - (dx * dx + dy * dy) / 24000) ** 2;
      const opacity = .12 + p.depth * .32 + .07 * Math.sin(t * 2.1) + near * .5;
      dot(px + dx * near * .35, py + dy * near * .35, .55 + p.depth * 1.02 + near, colors[0], opacity);
    }
  }

  // Four bright pulses travel along each of three phase-shifted waves.
  const pulse = Array.from({ length: 19 }, (_, i) => (.5 + .5 * Math.cos(i * turn / 19)) ** 6);
  function waves(panX, panY) {
    const amplitude = 99 + panY * 33;
    const frequency = .0142 + panX * .0016;
    const samples = pulse.length * 4;
    for (let i = 0; i < colors.length; i++) {
      const color = colors[i];
      const phase = i * turn / 3 - time * .48;
      const ordinate = px => {
        const pull = influence * clamp(1 - ((px - x) / 195) ** 2) ** 3;
        return -px * .12 + panY * 20 + pull * panY * 58 + amplitude * Math.sin(px * frequency + phase);
      };
      ctx.beginPath();
      for (let px = -width / 2; px <= width / 2; px += 4) ctx.lineTo(px, ordinate(px));
      ctx.globalAlpha = strength * (i === 0 ? .39 : .29);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.05;
      ctx.stroke();

      for (let j = 0; j < samples; j++) {
        const px = width * (((j + time * 3.9 + i * 6.333) / samples) % 1 - .5);
        const py = ordinate(px);
        const focus = pulse[j % pulse.length];
        if (j % pulse.length === 0) glow(px, py, color);
        else dot(px, py, .97 + focus * .67, color, .42 + focus * .42);
        const p = particles[(j + i * 17) % particles.length];
        const offset = 9 + 15 * Math.sin(p.phase + time * .4);
        dot(px + 5, py + offset, .8 + p.depth * .7, color, .23 + focus * .22);
        dot(px - 5, py - .8 * offset, .91, color, .2 + focus * .22);
      }
    }
  }

  function paint() {
    const panX = signed(x / 345) * influence;
    const panY = signed(y / 248) * influence;
    const near = influence * clamp(1.5 - Math.hypot(x, y) / 318);
    const pitch = 59 - near * 4 - panY * 4;
    const yaw = -45 + panX * 6 + near * 3;
    const depth = 1 + near * .095;
    const next = `rotateX(${pitch.toFixed(2)}deg) rotateZ(${yaw.toFixed(2)}deg) scaleZ(${depth.toFixed(3)})`;
    if (next !== projection) {
      stack.style.setProperty('--wave-projection', next);
      projection = next;
    }
    ctx.clearRect(-width / 2, -height / 2, width, height);
    dust(panX, panY);
    waves(panX, panY);
  }

  function wake(durationMs = 2600) {
    if (reduced.matches || document.hidden || !visible) return;
    wakeUntil = Math.max(wakeUntil, performance.now() + durationMs);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    frame = 0;
    const delta = now - last;
    const moving = Math.abs(inside - influence) > .01 ||
      (inside && Math.hypot(pointerX - x, pointerY - y) > 1);
    const keepGoing = inside || moving || now < wakeUntil;
    if (!keepGoing) {
      influence = inside;
      paint();
      return;
    }
    frame = requestAnimationFrame(tick);
    if (delta < 1000 / (moving ? 60 : 30) - 1) return;
    last = now;
    const dt = Math.min(.06, delta / 1000);
    // Ease gently into rest once the wake window finishes.
    const restScale = inside ? 1 : clamp((wakeUntil - now) / 900);
    time += dt * (moving ? 1 : restScale);
    const ease = 1 - Math.exp(-dt * 7);
    x += (pointerX - x) * ease;
    y += (pointerY - y) * ease;
    influence += (inside - influence) * ease;
    paint();
  }

  function point(event) {
    if (reduced.matches || !visible) return;
    clearTimeout(touchRelease);
    const box = canvas.getBoundingClientRect();
    pointerX = Math.max(-460, Math.min(460, ((event.clientX - box.left) / box.width - .5) * width));
    pointerY = ((event.clientY - box.top) / box.height - .5) * height;
    if (influence < .001) { x = pointerX; y = pointerY; }
    inside = 1;
    wake(1600);
  }

  function leave() {
    clearTimeout(touchRelease);
    if (inside) {
      inside = 0;
      wake(1200);
    }
  }

  function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (document.hidden || !visible || reduced.matches) {
      inside = 0;
      influence = 0;
    }
    if (document.hidden || !visible) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(2, devicePixelRatio);
    const w = Math.round(rect.width * ratio), h = Math.round(rect.height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(w / width, 0, 0, h / height, w / 2, h / 2);
    }
    dark = document.documentElement.dataset.theme === 'dark';
    colors = dark ? ['#70baff', '#58d3ec', '#addfff'] : ['#277be5', '#039ac1', '#145bce'];
    paint();
    if (reduced.matches) return;
    // Play a brief intro motion on view, then pause at 0 Hz until interaction.
    wake(3200);
  }

  hero.addEventListener('pointermove', point, { passive: true });
  hero.addEventListener('pointerdown', point, { passive: true });
  hero.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch' && inside) touchRelease = setTimeout(leave, 420);
    else leave();
  });
  hero.addEventListener('pointercancel', leave);
  window.addEventListener('blur', leave);
  window.addEventListener('resize', refresh);
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(layers);
})();
