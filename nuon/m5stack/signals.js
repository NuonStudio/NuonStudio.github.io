(() => {
  const green = '#10b981', blue = '#38bdf8', amber = '#f59e0b', violet = '#a78bfa', pink = '#fb7185';
  const grey = '#a1a1aa', tau = Math.PI * 2;
  const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

  // Generate a small color scale once for each moving instrument.
  function palette(...colors) {
    const stops = colors.map(color => parseInt(color.slice(1), 16));
    const shades = Array.from({ length: 256 }, (_, i) => {
      const position = i / 255 * (stops.length - 1);
      const a = stops[Math.floor(position)], b = stops[Math.ceil(position)];
      const channel = shift => Math.round(((a >> shift) & 255) * (1 - position % 1)
        + ((b >> shift) & 255) * (position % 1));
      return `rgb(${channel(16)},${channel(8)},${channel(0)})`;
    });
    return fraction => shades[Math.round(clamp(fraction) * 255)];
  }
  const heat = palette('#16213e', '#0284c7', green, amber, pink, '#fde68a');
  const band = palette(green, blue, amber);
  const hotRing = palette(amber, pink);
  const leds = [green, green, green, green, green, green, green, green,
    '#15ba90', '#1fbbaa', '#29bdc6', '#31bde0', blue, '#57aff9', '#859afa', pink];

  function box(ctx, x, y, w, h, color, radius = 1) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function panel(ctx, x, y, width, height) {
    ctx.strokeStyle = '#28282e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + .5, y + .5, width - 1, height - 1, 6);
    ctx.stroke();
  }

  function label(ctx, text, x, color = grey, align = 'left', y = 13) {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }

  // Use the playback clock for peak holds so pausing, seeking and resuming
  // give the same readout independently of browser frame rate.
  function envelope(t, sample) {
    const level = sample(t);
    let peak = level;
    for (let i = 1; i <= 28 && i * .06 <= t; i++) {
      peak = Math.max(peak, sample(t - i * .06) - .015 * i);
    }
    return { level, peak };
  }

  function meters(ctx, t, load, heating) {
    const base = heating ? .46 + .34 * load : .17;
    let loudest = 0;
    for (let row = 0; row < 2; row++) {
      const { level, peak } = envelope(t, time => clamp(base
        + .14 * Math.sin(3.25 * time + .8 * row)
        + .09 * Math.sin(5.7 * time + 1.2 + row)
        + .06 * Math.sin(1.35 * time + row), .06, .99));
      loudest = Math.max(loudest, peak);
      const y = 23 + row * 30;
      leds.forEach((color, i) => {
        const x = 14 + 7.4 * i;
        box(ctx, x, y, 5.4, 28, '#151518');
        const mark = i === Math.floor(16 * peak);
        if (mark) color = i === 15 ? pink : i > 12 ? violet : '#fff';
        ctx.globalAlpha = mark ? .95 : clamp(level * 16 - i) * .95;
        if (ctx.globalAlpha > 0) box(ctx, x, y, 5.4, 28, color);
        ctx.globalAlpha = 1;
      });
    }
    const color = loudest > .9 ? pink : loudest > .69 ? violet : loudest > .47 ? blue : green;
    label(ctx, 'VU L/R', 10);
    label(ctx, '-' + ((1 - loudest) * 36).toFixed(1) + ' dB', 135, color, 'right');
  }

  function heatmap(ctx, t, load, heating, fan, temperature) {
    label(ctx, 'CORE', 151);
    label(ctx, Math.round(temperature) + 'C', 230, amber, 'right');
    const cx = 3 + .6 * Math.sin(t * 1.9), cy = 1.5 + .45 * Math.cos(t * 2.5);
    const base = heating ? .44 + .59 * load : .26 + .37 * load;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 7; x++) {
        const distance = (x - cx) ** 2 + 1.7 * (y - cy) ** 2;
        const ripple = .045 * Math.sin(t * 3 + x * .65 + y);
        const value = base - .038 * distance + ripple - (fan ? .011 * (x + y) : 0);
        box(ctx, 155 + x * 10.4, 24 + y * 14.5, 8.4, 12.5, heat(value));
      }
    }
  }

  function rings(ctx, t, temperature, heating, fan) {
    label(ctx, 'RINGS', 10);
    const values = [
      clamp((temperature - 10) / 90, .1, .96),
      clamp((heating ? .24 + temperature * .006 : .14) + .08 * Math.cos(3.8 * t), .1, .96),
      (fan ? .82 : .2) + .04 * Math.sin(t * 1.6)
    ];
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    [amber, blue, green].forEach((color, i) => {
      box(ctx, 73 + i * 6, 10, 4, 4, color, 2);
      const r = 27 - i * 6, end = tau * (values[i] * .967 - .25);
      ctx.strokeStyle = color + '26';
      ctx.beginPath();
      ctx.arc(49, 52, r, 0, tau);
      ctx.stroke();
      ctx.strokeStyle = i ? color : hotRing((values[i] - .35) / .6);
      ctx.beginPath();
      ctx.arc(49, 52, r, -tau / 4, end);
      ctx.stroke();
      const x = 49 + r * Math.cos(end), y = 52 + r * Math.sin(end);
      box(ctx, x - 2.5, y - 2.5, 5, 5, color + '55', 2.5);
      box(ctx, x - 1, y - 1, 2, 2, '#fff', 1);
    });
    const mean = (values[0] + values[1] + values[2]) / 3;
    label(ctx, Math.round(mean * 100) + '%', 49, '#fafafa', 'center', 52.5);
  }

  function spectrum(ctx, t, load, heating, fan, duty) {
    label(ctx, 'SPECTRUM', 105);
    label(ctx, duty, 230, green, 'right');
    const strength = heating ? .28 + .46 * load : .14;
    for (let i = 0; i < 16; i++) {
      const base = strength * (1 - .061 * Math.abs(i - 4));
      const { level, peak } = envelope(t, time => clamp(base
        + .21 * Math.sin(2.8 * time + .75 * i)
        + (fan ? .12 : .05) * Math.cos(5.4 * time - 1.16 * i)
        + .09 * Math.sin(1.6 * time + .51 * i), .055, .88));
      const x = 108 + i * 7.5;
      box(ctx, x, 82 - 60 * level, 5.5, 60 * level, band(level / .8));
      box(ctx, x, 82 - 60 * peak, 5.5, 2, peak > .76 ? amber : '#e1e1e1', .5);
    }
  }

  window.drawM5Signals = (ctx, seconds, page, temp, heating, fan = true) => {
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 240, 113);
    ctx.font = '550 10px -apple-system, BlinkMacSystemFont, Arial, sans-serif';
    ctx.textBaseline = 'middle';
    const load = clamp((temp - 15) / 80), percent = Math.floor(load * 100);
    const duty = percent + '%';
    const temperature = clamp(temp + (heating ? 4 : -8) + (fan ? -2 : 5)
      + 6 * Math.sin(2 * seconds) + 3 * Math.sin(4 * seconds + .5), 12, 98);
    const width = page === 1 ? 137 : 91;
    panel(ctx, 4, 3, width, 85);
    panel(ctx, 8 + width, 3, 228 - width, 85);
    if (page === 1) {
      meters(ctx, seconds, load, heating);
      heatmap(ctx, seconds, load, heating, fan, temperature + (heating ? 4 : 0));
    } else {
      rings(ctx, seconds, temperature, heating, fan);
      spectrum(ctx, seconds, load, heating, fan, duty);
    }
    panel(ctx, 4, 92, 232, 18);
    label(ctx, 'DUTY', 11, grey, 'left', 101.5);
    label(ctx, duty, 45, green, 'left', 101.5);
    box(ctx, 76, 98, 129, 6, '#1e293b', 3);
    if (percent) box(ctx, 76, 98, percent * 1.29, 6, green, 3);
    label(ctx, page + '/2', 229, '#ff7a18', 'right', 101.5);
    ctx.restore();
  };
})();
