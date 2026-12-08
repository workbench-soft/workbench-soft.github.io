import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';

const white = [255, 255, 255, 255];
const magenta = [255, 0, 255, 255];

export async function openRepairDocument(page) {
  const project = await page.evaluate(() => {
    const width = 4000;
    const height = 2000;
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    try {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#f0f';
      ctx.fillRect(1600, 800, 400, 300);
      const layer = {
        name: 'Repair reference',
        png: canvas.toDataURL(),
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
      };
      return { format: 'workbench-paint', version: 1, width, height, active: 0, layers: [layer] };
    } finally {
      canvas.width = canvas.height = 0;
    }
  });
  await page.locator('#projectFile').setInputFiles({
    name: 'repair-endurance.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
  await page.locator('[data-tool="rectSelect"]').click();
  await drag(page, { x: 1400, y: 600 }, { x: 2200, y: 1400 });
  await page.locator('#aiFillSelection').waitFor();
}

export async function checkUnchangedRepair(page, layers) {
  assert.deepEqual(await pixel(page, 1800, 950), magenta);
  assert.deepEqual(await pixel(page, 1350, 550), white);
  assert.equal(await page.locator('#layerList').textContent(), layers);
  assert.equal(await page.locator('#undo').isDisabled(), true);
  assert.equal(await page.locator('#redo').isDisabled(), true);
}

export async function checkAllRepairPixels(page, repaired) {
  const result = await page.locator('#image').evaluate((canvas, repaired) => {
    const ctx = canvas.getContext('2d');
    let different = 0;
    const { width, height } = canvas;
    // Bound each additional readback to 64,000 pixels.
    for (let top = 0; top < height; top += 16) {
      const rows = Math.min(16, height - top);
      const data = ctx.getImageData(0, top, width, rows).data;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const defect = !repaired && x >= 1600 && x < 2000 && y + top >= 800 && y + top < 1100;
          if (data[i] !== 255 || data[i + 1] !== (defect ? 0 : 255) || data[i + 2] !== 255 || data[i + 3] !== 255)
            different++;
        }
    }
    return { pixels: width * height, different };
  }, repaired);
  assert.deepEqual(result, { pixels: 8000000, different: 0 }, 'full-image repair reference');
  return result;
}
