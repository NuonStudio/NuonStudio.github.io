(() => {
  const turn = Math.PI * 2;
  const degree = Math.PI / 180;
  const orbits = [
    { color: '#38bdf8', tilt: 0, phase: 25, rate: 234.375 },
    { color: '#10b981', tilt: 60, phase: 155, rate: -262.5 },
    { color: '#a78bfa', tilt: 120, phase: 275, rate: 206.25 }
  ];
  const particles = ['#fb7185', '#69aaff', '#ff8757', '#8f96ff', '#ffac25', '#a78bfa'];
  const starColors = ['#94a3b899', '#38bdf8b0', '#c4b5fd90', '#64748b70'];
  const beamColors = Array.from({ length: 192 }, (_, i) => {
    const colors = ['38bdf8', '10d9a3', 'e879f9', '38bdf8'];
    const band = Math.floor(i / 64), mix = i / 64 - band;
    return '#' + [0, 2, 4].map(start => {
      const a = parseInt(colors[band].slice(start, start + 2), 16);
      const b = parseInt(colors[band + 1].slice(start, start + 2), 16);
      return Math.round(a + (b - a) * mix).toString(16).padStart(2, '0');
    }).join('');
  });
  const stars = [
    [21, 27], [30, 79], [41, 44], [52, 92], [63, 30], [72, 72], [25, 60], [58, 51],
    [170, 31], [182, 82], [191, 40], [205, 67], [220, 26], [212, 87], [171, 69], [186, 53]
  ];

  function dot(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, turn);
    ctx.fill();
  }

  function sight(ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 240, 113);
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(4.5, 3.5, 231, 106, 6.5);
    ctx.stroke();
    stars.forEach(([x, y], i) => {
      if (i === 4 || i === 9) {
        ctx.fillStyle = '#b7e6fd60';
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
      ctx.fillStyle = starColors[i % 4];
      ctx.fillRect(x, y, 1, 1);
    });
    ctx.fillStyle = '#38bdf85e';
    for (const x of [6, 233]) {
      for (const y of [5, 107]) {
        ctx.fillRect(x < 120 ? x : x - 5, y, 6, 1);
        ctx.fillRect(x, y < 56 ? y : y - 5, 1, 6);
      }
    }
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#38bdf82c';
      ctx.fillRect(120 + side * 52, 56, side * 58, 1);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? '#38bdf82c' : '#38bdf855';
        ctx.fillRect(120 + side * (60 + 16 * i), i % 2 ? 55 : 54, 1, i % 2 ? 3 : 5);
      }
    }
    ctx.fillStyle = '#38bdf867';
    for (let i = 0; i < 36; i++) {
      const a = i * 10 * degree;
      const x = Math.round(47 * Math.cos(a));
      const y = Math.round(47 * Math.sin(a));
      ctx.fillRect(120 + x, 56 + y, y ? 1 : -4 * Math.sign(x), x ? 1 : -4 * Math.sign(y));
    }
  }

  function glow(ctx, x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, '#fff');
    light.addColorStop(.33, color);
    light.addColorStop(.55, color + '63');
    light.addColorStop(1, color + '00');
    dot(ctx, x, y, radius, light);
  }

  function shell(ctx, time, orbit, front) {
    const { color, tilt, phase, rate } = orbit;
    const pos = (phase + time * rate) * degree;
    const step = Math.sign(rate) * 9 * degree;
    ctx.save();
    ctx.rotate((tilt + time * 31.25) * degree);
    ctx.beginPath();
    ctx.ellipse(0, 0, 40, 15, 0, 0, front ? Math.PI : -Math.PI, !front);
    ctx.strokeStyle = color + (front ? '88' : '48');
    ctx.lineWidth = front ? .9 : .7;
    ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = 6; i >= 0; i--) {
      const end = pos - i * step;
      if ((Math.sin(end - step / 2) >= 0) !== front) continue;
      ctx.beginPath();
      ctx.ellipse(0, 0, 40, 15, 0, end - step, end, step < 0);
      ctx.lineWidth = 2.4 - i * .22;
      ctx.strokeStyle = color;
      ctx.globalAlpha = (front ? 1 : .7) * (1 - i / 7);
      ctx.stroke();
    }
    const depth = Math.sin(pos);
    if ((depth >= 0) === front) {
      const x = 40 * Math.cos(pos), y = 15 * depth;
      const size = 1.65 + depth * .36;
      ctx.globalAlpha = front ? 1 : .8;
      glow(ctx, x, y, size * 3.3, color);
      dot(ctx, x, y, size, '#fff');
    }
    ctx.restore();
  }

  function nucleus(ctx, time, sweep) {
    const flash = Math.max(0, 1 - Math.abs(sweep - .5) * 9);
    const wave = (sweep - .5) / .42;
    if (wave >= 0 && wave < 1) {
      ctx.beginPath();
      ctx.arc(0, 0, 6 + wave * 50, 0, turn);
      ctx.strokeStyle = `hsla(${190 + 95 * wave}, 90%, 69%, ${.78 * (1 - wave)})`;
      ctx.stroke();
    }
    glow(ctx, 0, 0, 10 + flash * 9, '#fb9341');
    particles.forEach((color, i) => {
      const a = (time * 93.75 + i * 60) * degree;
      const radius = 1.85 + .5 * Math.sin(a * 2 + i);
      const x = radius * Math.cos(a), y = radius * Math.sin(a);
      dot(ctx, x, y, 2, color);
      dot(ctx, x - .7, y - .7, .65, '#ffffffaa');
    });
    dot(ctx, 0, 0, 1.5 + flash * 1.4, '#fff');
  }

  function beam(ctx, time, sweep) {
    const x = (sweep - .5) * 100;
    const index = Math.floor(time * 83 + sweep * 128) % beamColors.length;
    const color = beamColors[index];
    ctx.save();
    ctx.rotate(21 * degree);
    const wake = ctx.createLinearGradient(x - 33, 0, x, 0);
    wake.addColorStop(0, color + '00');
    wake.addColorStop(.7, beamColors[(index + beamColors.length - 14) % beamColors.length]);
    wake.addColorStop(1, '#fff');
    ctx.fillStyle = wake;
    ctx.beginPath();
    ctx.moveTo(x - 33, 0);
    ctx.lineTo(x, -1.05);
    ctx.lineTo(x, 1.05);
    ctx.fill();
    glow(ctx, x, 0, 4.5, color);
    dot(ctx, x, 0, 1.25, '#fff');
    ctx.restore();
  }

  function labels(ctx, seconds, playing, speed) {
    ctx.font = '600 9px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4addae';
    ctx.fillText('M5 TEST', 11, 14);
    ctx.fillText('≈24.5 ms/f', 11, 27);
    ctx.fillStyle = '#53c8fc';
    ctx.fillText(`${speed.toFixed(1)}×  ${(seconds % 1000).toFixed(1)}s`, 11, 99);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a1a1aa';
    ctx.fillText('QUANTUM', 229, 14);
    const status = playing ? 'LIVE' : 'PAUSE';
    const color = playing ? '#23cf94' : '#f59e0b';
    dot(ctx, 223 - ctx.measureText(status).width, 99, 2, color);
    ctx.fillText(status, 229, 99);
  }

  window.drawM5Motion = (ctx, seconds, playing, speed = 1) => {
    const sweep = seconds / 1.8 % 1;
    ctx.save();
    sight(ctx);
    ctx.save();
    ctx.translate(120.5, 56.5);
    for (const orbit of orbits) shell(ctx, seconds, orbit, false);
    nucleus(ctx, seconds, sweep);
    for (const orbit of orbits) shell(ctx, seconds, orbit, true);
    beam(ctx, seconds, sweep);
    ctx.restore();
    labels(ctx, seconds, playing, speed);
    ctx.restore();
  };
})();
