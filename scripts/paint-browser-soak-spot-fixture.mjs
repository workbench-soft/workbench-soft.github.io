import { openCombinedProject } from './paint-browser-combined-project.mjs';

const width = 4000;
const height = 2000;
export const spots = Array.from({ length: 48 }, (_, i) => ({
  x: 400 + (i % 8) * 420,
  y: 290 + Math.floor(i / 8) * 290,
}));

/** Smoothing keeps strong edges, so its targets need faint skin texture around the spot. */
export async function openSpotEndurance(page, textured = []) {
  const project = await page.evaluate(
    ({ width, height, spots, textured }) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const context = canvas.getContext('2d');
      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#bd927b');
      gradient.addColorStop(1, '#d7a987');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      context.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (const { x, y } of textured)
        for (let row = -20; row < 20; row += 2) context.fillRect(x - 60, y + row, 120, 1);
      context.fillStyle = '#513910';
      for (const { x, y } of spots) context.fillRect(x - 2, y - 2, 5, 5);
      const layer = {
        name: 'Spot Healing endurance',
        png: canvas.toDataURL(),
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
      };
      canvas.width = canvas.height = 0;
      return { format: 'workbench-paint', version: 1, width, height, active: 0, layers: [layer] };
    },
    { width, height, spots, textured },
  );
  await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
  await page.locator('[data-tool="spotHealing"]').click();
  await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
  await page.locator('#size').fill('24');
  await page.locator('#feather').fill('50');
  await page.locator('#strength').fill('100');
}

export function observeSpotEndurance() {
  const viewport = document.querySelector('#viewport');
  const prototype = CanvasRenderingContext2D.prototype;
  const reads = [];
  const writes = [];
  const events = [];
  let started = null;
  const get = prototype.getImageData;
  const put = prototype.putImageData;
  prototype.getImageData = function (x, y, w, h, ...options) {
    if (started !== null) reads.push(w * h);
    return get.call(this, x, y, w, h, ...options);
  };
  prototype.putImageData = function (data, ...args) {
    if (started !== null) writes.push(data.width * data.height);
    return put.call(this, data, ...args);
  };
  for (const name of ['pointerdown', 'pointerup']) {
    viewport.addEventListener(
      name,
      () => {
        started = performance.now();
      },
      { capture: true },
    );
    viewport.addEventListener(name, () => {
      if (started !== null) events.push({ name, ms: performance.now() - started });
      started = null;
    });
  }
  window.spotEndurance = { reads, writes, events };
}
