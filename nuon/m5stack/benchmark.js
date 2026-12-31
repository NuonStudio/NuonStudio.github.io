(() => {
  // Ratios are from the hardware report. The ranges are rounded independently.
  const tests = [
    {
      name: 'Control',
      frame: [[3.34, 3.47], [6.71, 6.78]], ratio: '1.98',
      fps: [[154, 157], [110.5, 114.5]]
    },
    {
      name: 'Signals 01',
      frame: [[1.10, 1.17], [7.81, 8.06]], ratio: '6.96',
      fps: [[406.5, 423.5], [118.5, 122.5]]
    },
    {
      name: 'Signals 02',
      frame: [[2.71, 3.31], [7.91, 7.97]], ratio: '2.60',
      fps: [[240.5, 282.0], [121, 122]]
    },
    {
      name: 'Devices',
      frame: [[7.65, 7.72], [21.61, 21.70]], ratio: '2.81'
    },
    {
      name: 'Motion',
      frame: [[24.46, 24.57], [39.33, 39.48]], ratio: '1.61',
      fps: [[40, 40.5], 25.5]
    }
  ];
  const first = [17.51, 70.31];
  const mid = v => Array.isArray(v) ? (v[0] + v[1]) / 2 : v;
  // Compare paired FPS midpoints. The draw-time ratios describe a different metric.
  const fpsRatio = ({fps}) => fps ? mid(fps[0]) / mid(fps[1]) : 0;
  const largestSpeedup = ratio => tests.reduce((best, item, i) =>
    ratio(item) > ratio(tests[best]) ? i : best, 0);
  const featuredScene = {
    first: 0,
    frame: largestSpeedup(test => Number(test.ratio)),
    fps: largestSpeedup(fpsRatio)
  };
  const bounds = (value, digits) => Array.isArray(value)
    ? value.map(n => formatNumber(n, digits)).join('–') : formatNumber(value, digits);
  const selectors = document.querySelectorAll('[data-metric]');
  const lanes = document.querySelectorAll('.result .lane');
  const summary = document.querySelector('.metric-summary tbody');
  const result = document.querySelector('.result');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let test;

  function measurement(key, scene) {
    const values = key === 'first' ? first : scene[key];
    const ratio = key === 'fps' ? fpsRatio(scene)
      : key === 'first' ? first[1] / first[0] : Number(scene.ratio);
    const labels = values.map(value => bounds(value, key === 'fps' ? 1 : 2));
    const unit = key === 'fps' ? 'FPS' : 'ms';
    return { values, labels, unit, multiplier: formatNumber(ratio, 2) + '×' };
  }

  // The smaller rows preview exactly what the other two metric buttons open.
  function updateSummary(active) {
    summary.replaceChildren();
    for (const button of selectors) {
      const key = button.dataset.metric;
      button.setAttribute('aria-pressed', String(key === active));
      if (key === active) continue;
      const scene = tests[featuredScene[key]];
      const { labels, unit, multiplier } = measurement(key, scene);
      const row = summary.insertRow();
      const heading = document.createElement('th');
      heading.scope = 'row';
      const factor = document.createElement('strong');
      factor.textContent = multiplier;
      const name = document.createElement('small');
      name.textContent = scene.name;
      heading.append(button.textContent, ' ', factor, name);
      row.append(heading);
      for (const label of labels) {
        const suffix = document.createElement('span');
        suffix.textContent = unit;
        row.insertCell().append(label, ' ', suffix);
      }
    }
  }

  function select(key) {
    const fps = key === 'fps';
    const { values, labels, unit, multiplier } = measurement(key, test);
    const [nuon, lvgl] = values.map(mid);
    const delta = (fps ? nuon / lvgl - 1 : 1 - nuon / lvgl) * 100;
    const percent = formatNumber(delta, 1);
    const percentSign = ['fr', 'de'].includes(language) ? ' %' : '%';
    document.querySelector('#ratio').textContent = multiplier;
    const label = key === 'first' ? messages.firstSpeed
      : test.name.replace(' ', ' ') + ' · ' + (fps ? messages.logicalFps : messages.drawSpeed);
    document.querySelector('#metric-heading span').textContent = label;
    const change = document.querySelector('#metric-heading small');
    if (fps) {
      const extra = document.createElement('span');
      extra.textContent = messages.extraFps.replace('{n}', Math.round(nuon - lvgl));
      change.replaceChildren('+' + percent + percentSign, extra);
    } else {
      change.textContent = messages.lessTime.replace('{n}', percent);
    }
    result.dataset.kind = key;
    lanes.forEach((lane, i) => {
      lane.querySelector('span').textContent = labels[i] + ' ' + unit;
      lane.querySelector('i').style.width = (100 * mid(values[i]) / Math.max(nuon, lvgl)) + '%';
    });
    updateSummary(key);
  }

  const showScene = createM5Simulator(tests.map(t => t.name), (index, metric) => {
    test = tests[index];
    const keepFPS = test.fps && result.dataset.kind === 'fps';
    select(metric || (keepFPS ? 'fps' : 'frame'));
  });
  showScene(featuredScene.frame, 'frame');
  selectors.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.metric;
    showScene(featuredScene[key], key);
  }));

  const plots = document.querySelector('#plots');
  plots.innerHTML = tests.map(({name, frame}, index) => `
    <div class="test">
      <div class="scenario"><button type="button" data-test="${index}">
        <strong>${name}<svg aria-hidden="true"><use href="#external"/></svg></strong><span></span>
      </button></div>
      <div class="plots">
        ${frame.map((value, i) => `
          <div class="plot">
            <span class="sr-only">${i ? 'LVGL' : 'Nuon'}</span>
            <div class="bar-track"><i style="width:${100 * mid(value) / mid(frame[1])}%"></i></div>
            <span></span>
          </div>`).join('')}
      </div>
      <strong class="multiple"></strong>
    </div>`).join('');
  function translatePlots() {
    plots.querySelectorAll('.test').forEach((row, index) => {
      const {frame, ratio} = tests[index];
      row.querySelector('button span').textContent = messages.tests[index];
      row.querySelectorAll('.plot span:last-child').forEach((span, i) => {
        span.textContent = bounds(frame[i], 2) + ' ms';
      });
      row.querySelector('.multiple').textContent = formatNumber(Number(ratio), 2) + '×';
    });
  }
  translatePlots();
  document.addEventListener('localechange', () => {
    select(result.dataset.kind);
    translatePlots();
  });
  plots.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    showScene(Number(button.dataset.test), 'frame');
    const current = document.querySelector('.modes [aria-pressed=true]');
    current.focus({preventScroll: true});
    document.querySelector('.simulator').scrollIntoView({
      block: matchMedia('(max-width: 760px)').matches ? 'start' : 'center',
      behavior: reduce.matches ? 'instant' : 'smooth'
    });
  }));
  // Anchor to the answer after the plots and translated content have been laid out.
  window.addEventListener('pageshow', event => {
    if (!event.persisted && location.hash === '#impact') {
      requestAnimationFrame(() => {
        if (location.hash === '#impact') document.getElementById('impact').scrollIntoView({behavior: 'instant'});
      });
    }
  });
})();
