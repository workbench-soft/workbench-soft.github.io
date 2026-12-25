import assert from 'node:assert/strict';
import { press, snapshot } from './paint-android-strokes.mjs';

const share = (values, part) => values.toSorted((a, b) => a - b)[Math.floor((values.length - 1) * part)];

/** Opens a drawn picture of this size through the photo field of the editor. */
export async function openPicture(tab, width, height) {
  await tab.evaluate(
    async (w, h) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
      const context = canvas.getContext('2d');
      const colors = context.createLinearGradient(0, 0, w, h);
      for (const [stop, color] of ['#204080', '#d08040', '#40a060'].entries()) colors.addColorStop(stop / 2, color);
      context.fillStyle = colors;
      context.fillRect(0, 0, w, h);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const files = new DataTransfer();
      files.items.add(new File([blob], 'phone.png', { type: 'image/png' }));
      const input = document.querySelector('#file');
      input.files = files.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    },
    width,
    height,
  );
  await tab.until((w) => document.querySelector('#image').width === w, 'the opened picture', width);
  await tab.wait(1000);
}

/** Times 5 strokes of one finger on 8 megapixels, from Android's event to the next painted frame. */
export async function measurePhoneStrokes(tab, input) {
  await openPicture(tab, 4000, 2000);
  await press(tab, '[data-tool="brush"]');
  let start;
  await tab.evaluate(() => {
    window.paintTimes = { delays: [], frames: [] };
    let last = 0;
    let down = false;
    const frame = (now) => {
      if (last) window.paintTimes.frames.push(now - last);
      last = now;
      if (down) requestAnimationFrame(frame);
    };
    addEventListener('pointerdown', () => ((down = true), (last = 0), requestAnimationFrame(frame)), true);
    addEventListener('pointerup', () => (down = false), true);
    addEventListener(
      'pointermove',
      ({ timeStamp }) =>
        requestAnimationFrame(() => setTimeout(() => window.paintTimes.delays.push(performance.now() - timeStamp))),
      true,
    );
  });
  for (const y of [300, 650, 1000, 1350, 1700]) {
    // The 96 MiB history holds the last 3 steps at this size.
    if (y === 1000) start = await snapshot(tab);
    await input.stroke('touchscreen', [300, y], [3600, y], 1200);
  }
  const { delays, frames } = await tab.evaluate(() => window.paintTimes);
  assert.ok(delays.length > 100, 'the strokes have enough samples');
  for (let strokes = 0; strokes < 3; strokes += 1) await press(tab, '#undo');
  assert.equal((await snapshot(tab)).pixels, start.pixels, '3 Undo steps restore the 8 megapixel picture');
  const { usedSize } = await tab.send('Runtime.getHeapUsage');
  const summary = (values) => ({ n: values.length, median: share(values, 0.5), p95: share(values, 0.95) });
  return { delayMs: summary(delays), frameMs: summary(frames), heapMb: usedSize / 1e6 };
}

/** Enlarges 320×240 px 4 times with the default model. The phone downloads it on the first run. */
export async function measurePhoneUpscale(tab) {
  await openPicture(tab, 320, 240);
  const card = await tab.evaluate(async () => {
    const { vendor, architecture } = (await navigator.gpu?.requestAdapter())?.info ?? {};
    return { vendor, architecture };
  });
  const times = [];
  let provider;
  for (let turn = 0; turn < 2; turn += 1) {
    await press(tab, '#upscale');
    await tab.evaluate(() => {
      const factor = document.querySelector('#upscaleFactor');
      factor.value = '4';
      factor.dispatchEvent(new Event('change', { bubbles: true }));
      window.paintUpscale = [];
      const line = document.querySelector('#upscaleStatus');
      new MutationObserver(() => window.paintUpscale.push(line.textContent)).observe(line, { childList: true, subtree: true, characterData: true }); // prettier-ignore
    });
    const start = performance.now();
    await press(tab, '#upscaleStart');
    await tab.until(() => document.querySelector('#upscaleStatus').textContent.startsWith('Ready: 1280'), 'the result');
    times.push(performance.now() - start);
    provider = await tab.evaluate(() => window.paintUpscale.findLast((text) => / · tile /.test(text))?.split(' ')[0]);
    await press(tab, '#upscaleClose');
  }
  return { card, provider, firstMs: times[0], savedModelMs: times[1] };
}
