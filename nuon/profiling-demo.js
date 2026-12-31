(() => {
  const rootEl = document.querySelector('#profiler-lab');
  if (!rootEl) return;

  const canvas = rootEl.querySelector('canvas');
  const viewport = rootEl.querySelector('.profiler-viewport');
  const overlayButtons = [...rootEl.querySelectorAll('[data-sim-overlay]')];
  const actionButtons = {
    lower: rootEl.querySelector('[data-sim-action="lower"]'),
    raise: rootEl.querySelector('[data-sim-action="raise"]'),
    toggle: rootEl.querySelector('[data-sim-action="toggle"]'),
    pulse: rootEl.querySelector('[data-sim-action="pulse"]'),
  };
  const legend = rootEl.querySelector('.profiler-legend');
  const statState = rootEl.querySelector('[data-stat="state"]');
  const statNode = rootEl.querySelector('[data-stat="node"]');
  const statOverdraw = rootEl.querySelector('[data-stat="overdraw"]');
  const statBurst = rootEl.querySelector('[data-stat="burst"]');

  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');

  // Crisp logical coordinate space rendered natively at devicePixelRatio (up to 3x).
  const W = 640;
  const H = 416;
  // The arc spans 1/8 to 7/8 of a turn. The linear fallback uses the M5 SVG offsets.
  const dialStops = ctx.createConicGradient ? [0.22, 0.40, 0.52, 0.82] : [0, 0.32, 0.68, 1];

  // Interactive widgets in logical 640x416 coordinates.
  const NODES = {
    header: {id: 'header', name: 'StatusBar', x: 24, y: 18, w: 592, h: 48, r: 12},
    dial: {id: 'dial', name: 'ThermalCard', x: 24, y: 82, w: 288, h: 310, r: 20},
    lower: {id: 'lower', name: 'StepDown', x: 48, y: 312, w: 108, h: 56, r: 14},
    raise: {id: 'raise', name: 'StepUp', x: 180, y: 312, w: 108, h: 56, r: 14},
    heater: {id: 'heater', name: 'HeaterSwitch', x: 328, y: 82, w: 288, h: 106, r: 20},
    signal: {id: 'signal', name: 'SignalMeter', x: 328, y: 204, w: 288, h: 188, r: 20},
  };

  let showBounds = true;
  let showOverdraw = false;
  let temp = 24.0;
  let dialTemp = temp;
  let heating = true;
  let switchPos = 1;
  let switchVel = 0;
  let pulseUntil = 0;
  let pulsePhase = 0;
  let bars = [0.42, 0.66, 0.50, 0.80, 0.62, 0.46, 0.72, 0.36];

  let selectedId = 'dial';
  let hoveredId = null;
  let burstFrames = 0;
  let lastBurstFrames = 0;
  let rafId = 0;
  let lastTs = 0;
  let backingW = 0;
  let backingH = 0;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const layerBoxes = [];

  function tMsg(key, fallback) {
    return (typeof messages !== 'undefined' && messages && messages[key]) || fallback;
  }

  function fmtNum(n, digits) {
    if (typeof formatNumber === 'function') return formatNumber(n, digits);
    return n.toFixed(digits);
  }

  function syncCanvasResolution() {
    const rect = viewport.getBoundingClientRect();
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
    const cssW = rect.width > 0 ? rect.width : W;
    const cssH = rect.height > 0 ? rect.height : H;
    const nextW = Math.round(cssW * dpr);
    const nextH = Math.round(cssH * dpr);
    if (nextW !== backingW || nextH !== backingH) {
      backingW = nextW;
      backingH = nextH;
      canvas.width = backingW;
      canvas.height = backingH;
    }
    ctx.setTransform(backingW / W, 0, 0, backingH / H, 0, 0);
  }

  function roundRectPath(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function trackLayer(x, y, w, h, r = 0) {
    layerBoxes.push({x, y, w, h, r});
  }

  function drawCard(box, fill, stroke, active) {
    roundRectPath(box.x, box.y, box.w, box.h, box.r);
    ctx.fillStyle = fill;
    ctx.fill();
    trackLayer(box.x, box.y, box.w, box.h, box.r);
    if (stroke) {
      ctx.strokeStyle = active ? 'rgba(138, 186, 255, 0.55)' : stroke;
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.stroke();
    }
  }

  function computeOverdrawStats() {
    // Estimate overlap from the bounding boxes of this demo’s layers.
    const cols = 64;
    const rows = 42;
    const dx = W / cols;
    const dy = H / rows;
    let sum = 0;
    let peak = 1;
    for (let ry = 0; ry < rows; ry++) {
      const py = (ry + 0.5) * dy;
      for (let rx = 0; rx < cols; rx++) {
        const px = (rx + 0.5) * dx;
        let depth = 0;
        for (let i = 0; i < layerBoxes.length; i++) {
          const b = layerBoxes[i];
          if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) depth++;
        }
        sum += depth;
        if (depth > peak) peak = depth;
      }
    }
    return {avg: sum / (cols * rows), peak};
  }

  function renderScene(isAnimating) {
    syncCanvasResolution();
    layerBoxes.length = 0;

    // 1. Crisp background canvas
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0a101d');
    bgGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    trackLayer(0, 0, W, H, 0);

    // Subtle ambient glow behind thermal dial
    const glow = ctx.createRadialGradient(168, 194, 16, 168, 194, 160);
    glow.addColorStop(0, heating ? 'rgba(56, 189, 248, 0.13)' : 'rgba(100, 116, 139, 0.08)');
    glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(24, 82, 288, 310);

    // 2. Top status bar
    drawCard(NODES.header, '#131d31', '#22324d', hoveredId === 'header');

    // Status indicator dot
    ctx.fillStyle = isAnimating ? '#38bdf8' : (heating ? '#22c55e' : '#64748b');
    ctx.beginPath();
    ctx.arc(48, 42, 6, 0, Math.PI * 2);
    ctx.fill();
    if (isAnimating) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(48, 42, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('Nuon Panel', 66, 42);

    // Activity indicator on the right of the header
    const pillText = isAnimating ? 'ACTIVE' : 'IDLE · 0 Hz';
    ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    const pillW = Math.ceil(ctx.measureText(pillText).width) + 24;
    const pillX = 598 - pillW;
    roundRectPath(pillX, 28, pillW, 28, 14);
    ctx.fillStyle = isAnimating ? 'rgba(56, 189, 248, 0.18)' : 'rgba(34, 197, 94, 0.14)';
    ctx.fill();
    ctx.strokeStyle = isAnimating ? 'rgba(56, 189, 248, 0.45)' : 'rgba(34, 197, 94, 0.36)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isAnimating ? '#7dd3fc' : '#86efac';
    ctx.textAlign = 'center';
    ctx.fillText(pillText, pillX + pillW / 2, 42.5);
    trackLayer(pillX, 28, pillW, 28, 14);

    // 3. Left card: Thermal dial + stepper buttons
    drawCard(NODES.dial, '#131d31', '#22324d', hoveredId === 'dial');

    const cx = 168;
    const cy = 204;
    const r = 76;
    const frac = (dialTemp - 16) / 14;
    const startA = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;

    // Dial track
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e2c44';
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, startA + sweep);
    ctx.stroke();
    trackLayer(cx - r - 8, cy - r - 8, (r + 8) * 2, (r + 8) * 2, r);

    // Keep the M5 colors fixed to the scale, with the gradient seam in the bottom gap.
    const arcGrad = ctx.createConicGradient
      ? ctx.createConicGradient(Math.PI / 2, cx, cy)
      : ctx.createLinearGradient(cx - r, cy, cx + r, cy - r * 0.32);
    if (heating) {
      arcGrad.addColorStop(dialStops[0], '#2199ff');
      arcGrad.addColorStop(dialStops[1], '#10e1c5');
      arcGrad.addColorStop(dialStops[2], '#ffc443');
      arcGrad.addColorStop(dialStops[3], '#ff572b');
    } else {
      arcGrad.addColorStop(0.125, '#475569');
      arcGrad.addColorStop(0.875, '#94a3b8');
    }
    const endA = startA + sweep * frac;
    ctx.strokeStyle = arcGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, endA);
    ctx.stroke();

    // End cap highlight dot
    const endX = cx + Math.cos(endA) * r;
    const endY = cy + Math.sin(endA) * r;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(endX, endY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Crisp temperature text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 32px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(temp.toFixed(1) + '°C', cx, cy - 2);
    trackLayer(cx - 64, cy - 22, 128, 36, 6);

    ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SETPOINT', cx, cy + 32);

    // Stepper buttons
    drawCard(NODES.lower, hoveredId === 'lower' ? '#243654' : '#1b2940', '#2e4466', hoveredId === 'lower');
    drawCard(NODES.raise, hoveredId === 'raise' ? '#243654' : '#1b2940', '#2e4466', hoveredId === 'raise');
    ctx.font = '600 28px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText('−', NODES.lower.x + NODES.lower.w / 2, NODES.lower.y + NODES.lower.h / 2 + 1);
    ctx.fillText('+', NODES.raise.x + NODES.raise.w / 2, NODES.raise.y + NODES.raise.h / 2 + 1);

    // 4. Right top card: Spring-animated heater switch
    drawCard(NODES.heater, '#131d31', '#22324d', hoveredId === 'heater');
    ctx.textAlign = 'left';
    ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText('Heater', 352, 122);
    ctx.font = '600 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = heating ? '#34d399' : '#94a3b8';
    ctx.fillText(heating ? 'ON' : 'OFF', 352, 150);

    const sx = 500;
    const sy = 113;
    const sw = 88;
    const sh = 44;
    roundRectPath(sx, sy, sw, sh, 22);
    ctx.fillStyle = switchPos > 0.5 ? '#2563eb' : '#334155';
    ctx.fill();
    trackLayer(sx, sy, sw, sh, 22);

    const knobX = sx + 22 + switchPos * (sw - 44);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(knobX, sy + 22, 16, 0, Math.PI * 2);
    ctx.fill();
    trackLayer(knobX - 16, sy + 6, 32, 32, 16);

    // 5. Right bottom card: Signal meter bars
    drawCard(NODES.signal, '#131d31', '#22324d', hoveredId === 'signal');
    ctx.textAlign = 'left';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SIGNAL LEVEL', 352, 232);

    const bx0 = 352;
    const byBottom = 368;
    const maxBh = 108;
    const barW = 20;
    const barGap = 11.4;
    for (let i = 0; i < bars.length; i++) {
      const bx = bx0 + i * (barW + barGap);
      roundRectPath(bx, byBottom - maxBh, barW, maxBh, 6);
      ctx.fillStyle = '#1b283f';
      ctx.fill();
      trackLayer(bx, byBottom - maxBh, barW, maxBh, 6);

      const bh = Math.max(10, Math.round(bars[i] * maxBh));
      const col = i >= 6 ? '#f59e0b' : i >= 4 ? '#38bdf8' : '#22c55e';
      roundRectPath(bx, byBottom - bh, barW, bh, 6);
      ctx.fillStyle = heating ? col : '#475569';
      ctx.fill();
      trackLayer(bx, byBottom - bh, barW, bh, 6);
    }

    // A translucent fill accumulates where the preview layers overlap.
    if (showOverdraw) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      for (let i = 1; i < layerBoxes.length; i++) {
        const b = layerBoxes[i];
        roundRectPath(b.x, b.y, b.w, b.h, b.r);
        ctx.fill();
      }
    }

    // 7. Optional Layout Bounds / Inspector overlay (crisp Retina wireframe & dimension tag)
    if (showBounds) {
      const nodeList = Object.values(NODES);
      for (const n of nodeList) {
        const active = n.id === selectedId || n.id === hoveredId;
        roundRectPath(n.x + 0.5, n.y + 0.5, n.w - 1, n.h - 1, n.r);
        ctx.save();
        ctx.strokeStyle = active ? '#38bdf8' : 'rgba(125, 211, 252, 0.32)';
        ctx.lineWidth = active ? 2 : 1;
        if (!active) ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.restore();
      }

      const focus = NODES[hoveredId || selectedId] || NODES.dial;
      const tag = `${focus.name}  ${focus.w}×${focus.h}`;
      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      const tagW = Math.ceil(ctx.measureText(tag).width) + 16;
      const tagH = 22;
      const insideTop = focus.id === 'dial' || focus.id === 'heater' || focus.id === 'signal' || focus.id === 'header';
      const tagX = insideTop
        ? (focus.id === 'dial' ? focus.x + 12 : focus.x + focus.w - tagW - 12)
        : Math.min(W - tagW - 8, Math.max(8, focus.x));
      const tagY = insideTop
        ? (focus.id === 'header' ? focus.y + (focus.h - tagH) / 2 : focus.y + 10)
        : focus.y - tagH - 6;
      roundRectPath(tagX, tagY, tagW, tagH, 6);
      ctx.fillStyle = '#0369a1';
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, tagX + tagW / 2, tagY + tagH / 2 + 0.5);
    }

    return computeOverdrawStats();
  }

  function paintFrame(dtSec) {
    let activeAnim = false;
    // Show the setpoint immediately and ease the dial toward it, even on repeated taps.
    if (!reducedMotion?.matches && Math.abs(temp - dialTemp) > 0.005) {
      dialTemp += (temp - dialTemp) * (1 - Math.exp(-22 * dtSec));
      activeAnim = true;
    } else {
      dialTemp = temp;
    }

    const targetSwitch = heating ? 1 : 0;
    if (reducedMotion && reducedMotion.matches) {
      switchPos = targetSwitch;
      switchVel = 0;
    } else if (Math.abs(targetSwitch - switchPos) > 0.003 || Math.abs(switchVel) > 0.003) {
      const k = 280;
      const c = 32;
      const acc = (targetSwitch - switchPos) * k - switchVel * c;
      switchVel += acc * dtSec;
      switchPos = Math.max(0, Math.min(1, switchPos + switchVel * dtSec));
      activeAnim = true;
    } else {
      switchPos = targetSwitch;
      switchVel = 0;
    }

    const now = performance.now();
    if (now < pulseUntil) {
      pulsePhase += dtSec * 8.5;
      for (let i = 0; i < bars.length; i++) {
        bars[i] = 0.20 + 0.74 * (0.5 + 0.5 * Math.sin(pulsePhase + i * 0.72));
      }
      activeAnim = true;
    }

    if (activeAnim) {
      burstFrames++;
      lastBurstFrames = burstFrames;
    } else {
      burstFrames = 0;
    }

    const stats = renderScene(activeAnim);
    updateReadout(activeAnim, stats);
    return activeAnim;
  }

  function updateReadout(active, stats) {
    if (statState) {
      statState.textContent = active
        ? tMsg('simActiveReadout', 'Active')
        : tMsg('simIdleReadout', 'Idle · 0 Hz');
      statState.classList.toggle('idle', !active);
    }
    if (statNode) {
      const focus = NODES[hoveredId || selectedId] || NODES.dial;
      statNode.textContent = `${focus.name} · ${focus.w}×${focus.h}`;
    }
    if (statOverdraw && stats) {
      statOverdraw.textContent = `${fmtNum(stats.avg, 1)}× / ${fmtNum(stats.peak, 1)}×`;
    }
    if (statBurst) {
      if (active) {
        statBurst.textContent = `${burstFrames} ${tMsg('simFramesUnit', 'frames')}`;
      } else if (lastBurstFrames > 0) {
        statBurst.textContent = `${lastBurstFrames} ${tMsg('simFramesUnit', 'frames')} → 0 Hz`;
      } else {
        statBurst.textContent = tMsg('simZeroWakeups', '0 wakeups / s');
      }
    }
    if (legend) legend.hidden = !showOverdraw;
    if (actionButtons.toggle) {
      actionButtons.toggle.setAttribute('aria-pressed', String(heating));
    }
  }

  function schedule() {
    if (rafId) return;
    lastTs = performance.now();
    rafId = requestAnimationFrame(step);
  }

  function step(ts) {
    rafId = 0;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    const keepGoing = paintFrame(dt);
    if (keepGoing) {
      rafId = requestAnimationFrame(step);
    }
  }

  function stepTemp(delta) {
    const next = Math.round(Math.max(16, Math.min(30, temp + delta)) * 2) / 2;
    selectedId = delta < 0 ? 'lower' : 'raise';
    if (next === temp) {
      paintFrame(0.016);
      return;
    }
    temp = next;
    lastBurstFrames = 1;
    schedule();
  }

  function toggleHeater() {
    selectedId = 'heater';
    heating = !heating;
    burstFrames = 0;
    schedule();
  }

  function triggerPulse() {
    selectedId = 'signal';
    burstFrames = 0;
    pulseUntil = performance.now() + (reducedMotion && reducedMotion.matches ? 80 : 1200);
    if (reducedMotion && reducedMotion.matches) {
      pulsePhase += 0.9;
      for (let i = 0; i < bars.length; i++) {
        bars[i] = 0.20 + 0.74 * (0.5 + 0.5 * Math.sin(pulsePhase + i * 0.72));
      }
    }
    schedule();
  }

  function hitNode(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    const y = ((event.clientY - rect.top) / rect.height) * H;
    const inBox = b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
    if (inBox(NODES.lower)) return 'lower';
    if (inBox(NODES.raise)) return 'raise';
    if (inBox(NODES.heater)) return 'heater';
    if (inBox(NODES.signal)) return 'signal';
    if (inBox(NODES.header)) return 'header';
    if (inBox(NODES.dial)) return 'dial';
    return null;
  }

  let initialized = false;
  function ensureInit() {
    if (initialized) return;
    initialized = true;
    paintFrame(0.016);
  }

  for (const btn of overlayButtons) {
    btn.addEventListener('click', () => {
      if (btn.dataset.simOverlay === 'bounds') {
        showBounds = !showBounds;
        btn.setAttribute('aria-pressed', String(showBounds));
      } else if (btn.dataset.simOverlay === 'overdraw') {
        showOverdraw = !showOverdraw;
        btn.setAttribute('aria-pressed', String(showOverdraw));
      }
      initialized = true;
      if (!rafId) paintFrame(0.016);
    });
  }

  actionButtons.lower?.addEventListener('click', () => { initialized = true; stepTemp(-0.5); });
  actionButtons.raise?.addEventListener('click', () => { initialized = true; stepTemp(0.5); });
  actionButtons.toggle?.addEventListener('click', () => { initialized = true; toggleHeater(); });
  actionButtons.pulse?.addEventListener('click', () => { initialized = true; triggerPulse(); });

  viewport?.addEventListener('pointermove', event => {
    const id = hitNode(event);
    if (id !== hoveredId) {
      hoveredId = id;
      initialized = true;
      if (!rafId) paintFrame(0.016);
    }
  });
  viewport?.addEventListener('pointerleave', () => {
    if (hoveredId !== null) {
      hoveredId = null;
      if (initialized && !rafId) paintFrame(0.016);
    }
  });
  viewport?.addEventListener('click', event => {
    initialized = true;
    const id = hitNode(event);
    if (id === 'lower') stepTemp(-0.5);
    else if (id === 'raise') stepTemp(0.5);
    else if (id === 'heater') toggleHeater();
    else if (id === 'signal') triggerPulse();
    else if (id) {
      selectedId = id;
      if (!rafId) paintFrame(0.016);
    }
  });

  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      if (initialized && !rafId) paintFrame(0.016);
    }).observe(viewport);
  }
  window.addEventListener('resize', () => {
    if (initialized && !rafId) paintFrame(0.016);
  });
  document.addEventListener('localechange', () => {
    if (initialized && !rafId) paintFrame(0.016);
  });

  // Defer the initial HiDPI draw until the section approaches the viewport,
  // then settle immediately at 0 Hz idle (zero ongoing rAF).
  if (typeof IntersectionObserver === 'function' && rootEl.getBoundingClientRect().top >= window.innerHeight + 400) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        ensureInit();
      }
    }, { rootMargin: '400px 0px' });
    observer.observe(rootEl);
  } else {
    ensureInit();
  }
})();
