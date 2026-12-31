/** Observes the local build in a regular Safari tab, outside the WebDriver input shield. */
export async function observePinch() {
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  while (!document.querySelector('#layerList .layer-row')) await pause(100);
  const canvas = document.querySelector('#image');
  const stage = document.querySelector('#stage');
  const undo = document.querySelector('#undo');
  const redo = document.querySelector('#redo');
  const report = (message) => canvas.setAttribute('aria-label', message);
  const width = () => stage.getBoundingClientRect().width;
  const pixels = () => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  const same = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);
  let errors = 0;
  window.addEventListener('error', () => errors++);
  window.addEventListener('unhandledrejection', () => errors++);
  document.querySelector('[data-tool="brush"]').click();
  stage.scrollIntoView({ block: 'center' });
  await pause(500);
  const initial = pixels();
  report('Paint tap ready');
  while (undo.disabled) await pause(100);
  if (same(initial, pixels())) return report('Tap left the canvas blank');
  undo.click();
  while (redo.disabled) await pause(100);
  await pause(300);
  if (!undo.disabled || !same(initial, pixels())) return report('Undo failed before pinch');
  const before = width();
  let fingers = 0;
  let finished = false;
  stage.addEventListener(
    'touchstart',
    (event) => {
      if (event.isTrusted) fingers = Math.max(fingers, event.touches.length);
    },
    true,
  );
  document.addEventListener(
    'touchend',
    (event) => {
      if (event.isTrusted && !event.touches.length) finished = true;
    },
    true,
  );
  report('Paint pinch ready');
  while (!finished) await pause(100);
  await pause(500);
  const after = width();
  const detail = `${fingers} fingers, ${before} to ${after}`;
  if (fingers !== 2 || after <= before * 1.5) return report('Zoom failed ' + detail);
  if (!undo.disabled || redo.disabled || !same(initial, pixels())) return report('Pinch changed pixels or history');
  if (errors) return report('Page errors during pinch');
  report('Paint zoom passed ' + detail);
}
