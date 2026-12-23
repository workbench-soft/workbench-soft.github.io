import assert from 'node:assert/strict';
import { installDrawArea } from './paint-browser-draw-area.mjs';

export const keys = ['0123456789abcdef0123456789abcdef', 'fedcba9876543210fedcba9876543210'];
const white = [255, 255, 255, 255];
const red = [255, 0, 0, 255];
const blue = [0, 0, 255, 255];

export async function openTransformProject(page) {
  const project = await page.evaluate((keys) => {
    const width = 4000;
    const height = 2000;
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const ctx = canvas.getContext('2d');
    const metadata = { visible: true, locked: false, opacity: 1, blend: 'source-over' };
    try {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, width, height);
      const background = { ...metadata, name: 'Paper', layerKey: keys[0], png: canvas.toDataURL() };
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#f00';
      ctx.fillRect(1000, 900, 12, 24);
      ctx.fillStyle = '#00f';
      ctx.fillRect(1012, 900, 12, 24);
      const object = { ...metadata, name: 'Object', layerKey: keys[1], png: canvas.toDataURL() };
      return { format: 'workbench-paint', version: 1, width, height, active: 1, layers: [background, object] };
    } finally {
      canvas.width = canvas.height = 0;
    }
  }, keys);
  await page.locator('#projectFile').setInputFiles({
    name: 'transform-endurance.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
  await selectTransform(page);
}

export async function selectTransform(page) {
  await page.locator('[data-tool="transform"]').click();
  await page.locator('#stage').focus();
}

export async function checkTransformPixels(page, count) {
  const samples = await page.locator('#image').evaluate((canvas, count) => {
    const x = 1000 + count * 10;
    const ctx = canvas.getContext('2d');
    return [
      [x - 1, 911],
      [x + 3, 911],
      [x + 15, 911],
      [x + 24, 911],
      [100, 100],
    ].map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data]);
  }, count);
  assert.deepEqual(samples, [white, red, blue, white, white], 'exact object at translation ' + count);
}

export async function measureTransformDraws(page) {
  await page.evaluate(installDrawArea);
  await page.evaluate(() => {
    const original = CanvasRenderingContext2D.prototype.drawImage;
    const counts = { source: 0, display: 0, sourceMax: 0, displayMax: 0, fullCopies: 0, fullDisplay: 0 };
    window.transformDrawCounts = counts;
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      if (this.canvas.width === 4000 && this.canvas.height === 2000) {
        const display = this.canvas.id === 'image';
        if (display) {
          const area = window.paintDrawArea(this, args);
          counts.display++;
          counts.displayMax = Math.max(counts.displayMax, area);
          if (area >= 4000 * 2000) counts.fullDisplay++;
        } else if (args.length === 9) {
          counts.source++;
          counts.sourceMax = Math.max(counts.sourceMax, args[3] * args[4]);
        } else if (args.length === 3 && args[0].width === 4000 && args[0].height === 2000) counts.fullCopies++;
      }
      return original.apply(this, args);
    };
  });
}
