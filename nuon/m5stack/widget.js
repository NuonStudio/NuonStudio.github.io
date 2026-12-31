// Mount before studio.js collects translatable text for both the product page and the report.
(() => {
  const section = document.querySelector('.showdown');
  document.querySelector('svg.symbols').insertAdjacentHTML('beforeend', `
    <symbol id="replay" viewBox="0 0 24 24"><path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.8 8"/></symbol>
    <symbol id="play" viewBox="0 0 24 24"><path d="M6 4v16l14-8z" fill="currentColor"/></symbol>
    <symbol id="pause" viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="4"/></symbol>
    <symbol id="angle" viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12l9-5M3 7l9 5"/></symbol>`);
  section.querySelector('.copy').insertAdjacentHTML('beforeend', `
    <div class="selectors" role="group" data-aria="benchmarkMetric" aria-label="Benchmark metric">
      <button type="button" aria-pressed="true" data-metric="frame"><span data-i18n="frameTime">Frame time</span></button>
      <button type="button" aria-pressed="false" data-metric="first"><span data-i18n="firstFrame">First frame</span></button>
      <button type="button" aria-pressed="false" data-metric="fps"><span data-i18n="logicalFps">Logical FPS</span></button>
    </div>
    <div class="result" aria-live="polite" aria-atomic="true">
      <div class="highlight">
        <strong id="ratio"></strong>
        <div id="metric-heading">
          <span></span>
          <small></small>
        </div>
      </div>
      <div class="lane"><strong>Nuon</strong><div><i></i></div><span></span></div>
      <div class="lane"><strong>LVGL 9.6.1</strong><div><i></i></div><span></span></div>
    </div>
    <table class="metric-summary">
      <thead><tr><td></td><th scope="col">Nuon</th><th scope="col">LVGL 9.6.1</th></tr></thead>
      <tbody></tbody>
    </table>
    <p class="fps-note" data-i18n="fpsNote">Both builds sent pixels over 80 MHz SPI. Logical FPS counts submitted updates. The display controller defaults to about 60 Hz.</p>`);
  section.insertAdjacentHTML('beforeend', `
    <figure class="simulator">
      <div class="stage-m5">
        <div class="device">
          <div class="case">
            <div class="edge bottom" aria-hidden="true"><span></span><i></i></div>
            <div class="edge right" aria-hidden="true">
              <div class="usb"></div>
              <div class="grove"><b></b><b></b><b></b><b></b></div>
              <i></i><i></i>
            </div>
            <div class="face">
              <div class="bezel">
                <div class="lcd" lang="en">
                  <div class="modes" role="group" data-aria="screens" aria-label="M5 screens">
                    <button type="button" aria-pressed="false">Control</button>
                    <button type="button" aria-pressed="true">Signals</button>
                    <button type="button" aria-pressed="false">Devices</button>
                    <button type="button" aria-pressed="false">Motion</button>
                  </div>
                  <div class="dashboard" hidden></div>
                  <button type="button" class="visual">
                    <canvas width="720" height="339"></canvas>
                  </button>
                  <div class="nodes" hidden>
                    <div class="node-header">NODES <span></span></div>
                    <div class="node-list" role="listbox" data-aria="nodes" aria-label="Device nodes" tabindex="0"></div>
                  </div>
                </div>
              </div>
              <button id="m5-key" type="button">
                <span aria-hidden="true">M5</span>
                <span class="sr-only">M5 button, cycle temperature</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="demo-controls">
        <button id="run-demo" type="button" data-playing="true">
          <span class="pause"><svg aria-hidden="true"><use href="#pause"/></svg><span data-i18n="pause">Pause</span></span>
          <span class="play"><svg aria-hidden="true"><use href="#play"/></svg><span data-i18n="play">Play</span></span>
        </button>
        <button id="reset-demo" type="button"><svg aria-hidden="true"><use href="#replay"/></svg><span data-i18n="reset">Reset</span></button>
        <button id="face-on" type="button" aria-pressed="false"><svg aria-hidden="true"><use href="#angle"/></svg><span data-i18n="front">Front view</span></button>
      </div>
      <figcaption>
        <div class="scene-switch">
          <button id="previous-scene" type="button"><svg aria-hidden="true"><use href="#forward"/></svg><span class="sr-only" data-i18n="previous">Previous scene</span></button>
          <span aria-live="polite"><span data-i18n="simulation">Test simulation</span> · <strong id="scene-name"></strong></span>
          <button id="next-scene" type="button"><svg aria-hidden="true"><use href="#forward"/></svg><span class="sr-only" data-i18n="next">Next scene</span></button>
        </div>
        <span id="scene-hint"></span>
      </figcaption>
    </figure>`);
})();
