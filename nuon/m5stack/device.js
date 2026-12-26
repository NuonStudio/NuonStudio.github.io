(() => {
  const stage = document.querySelector('.stage-m5');
  const device = stage.querySelector('.device');
  const body = device.querySelector('.case');
  const front = document.querySelector('#face-on');

  // The view stays above the bottom edge and to the right of the screen.
  // Join those two visible walls to the rounded face with curved corners.
  const pieces = document.createDocumentFragment();
  const segments = 12;
  const width = 8 * Math.sin(Math.PI / (4 * segments)) + .06;
  for (const [x, y, angle] of [[46, -21, -90], [46, 21, 0], [-46, 21, 90]]) {
    for (let i = 0; i < segments; i++) {
      const deg = angle + (i + .5) * 90 / segments;
      const rad = deg * Math.PI / 180;
      const dx = x + 4 * Math.cos(rad);
      const dy = y + 4 * Math.sin(rad);
      const strip = document.createElement('i');
      strip.className = 'edge';
      strip.style.width = width + 'cqw';
      strip.style.transform = `translate(-50%, -50%) translate3d(${dx}cqw, ${dy}cqw, -13cqw) rotateZ(${deg - 90}deg) rotateX(-90deg)`;
      strip.style.filter = `brightness(${.83 + .17 * Math.sin(rad)})`;
      pieces.append(strip);
    }
  }
  body.prepend(pieces);

  let yaw = -16, pitch = 16, pointer;
  function orient(x, y) {
    yaw = Math.max(-33, Math.min(x, 0));
    pitch = Math.min(34, Math.max(0, y));
    // Leave space for the visible edges as the case turns towards the viewer.
    const tilt = Math.max(0, (pitch - 16) / 18) + Math.max(0, (-yaw - 16) / 17);
    body.style.setProperty('--zoom', 1 - .11 * tilt);
    body.style.setProperty('--yaw', yaw + 'deg');
    body.style.setProperty('--pitch', pitch + 'deg');
    body.style.setProperty('--roll', -Math.min(6, (pitch - yaw) / 5) + 'deg');
    front.setAttribute('aria-pressed', String(!yaw && !pitch));
  }
  front.addEventListener('click', () => {
    if (yaw || pitch) orient(0, 0);
    else orient(-16, 16);
  });
  stage.addEventListener('pointerdown', event => {
    if (event.target.closest('.lcd,button') || !event.isPrimary || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    pointer = { x: event.clientX, y: event.clientY, yaw, pitch };
    device.classList.add('dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (!event.isPrimary || !stage.hasPointerCapture(event.pointerId)) return;
    const scale = 75 / device.clientWidth;
    orient(pointer.yaw + (event.clientX - pointer.x) * scale,
      pointer.pitch - (event.clientY - pointer.y) * scale);
  });
  stage.addEventListener('lostpointercapture', () => device.classList.remove('dragging'));
})();
