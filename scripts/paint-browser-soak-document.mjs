import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { drag, pixel } from './paint-browser-move.mjs';

export const width = 4000;
export const height = 2000;
export const rows = Array.from({ length: 48 }, (_, index) => 280 + index * 30);
const black = [0, 0, 0, 255];
const white = [255, 255, 255, 255];

export async function openSoakDocument(page) {
  const png = await page.evaluate(
    ({ width, height }) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, width, height);
      return canvas.toDataURL();
    },
    { width, height },
  );
  const project = {
    format: 'workbench-paint',
    version: 1,
    width,
    height,
    active: 0,
    layers: [{ name: 'Endurance paper', png, visible: true, locked: false, opacity: 1, blend: 'source-over' }],
  };
  await page.locator('#projectFile').setInputFiles({
    name: 'endurance.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
  await page.locator('[data-tool="brush"]').click();
  await page.locator('#size').fill('16');
  await page.locator('#opacity').fill('100');
  await page.locator('#color').fill('#000000');
  await page.locator('#brushFeather').fill('0');
}

export async function exerciseSoakBatch(page, batchRows) {
  const durations = [];
  for (const y of batchRows) {
    assert.deepEqual(await pixel(page, 1500, y), white);
    const start = performance.now();
    await drag(page, { x: 1300, y }, { x: 1800, y });
    durations.push(performance.now() - start);
    assert.deepEqual(await pixel(page, 1500, y), black);
  }
  const last = batchRows.slice(-3);
  for (const y of [...last].reverse()) {
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 1500, y), white);
  }
  assert.equal(await page.locator('#undo').isDisabled(), true, '96 MiB history retains three full raster snapshots');
  for (const y of last) {
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 1500, y), black);
  }
  assert.equal(await page.locator('#redo').isDisabled(), true);
  return durations;
}

export async function verifySoakReloadAndExport(page) {
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#image').width === 4000);
  for (const y of rows) assert.deepEqual(await pixel(page, 1500, y), black, 'recovered stroke at ' + y);
  await page.locator('#undo').click();
  assert.deepEqual(await pixel(page, 1500, rows.at(-1)), white);
  await page.locator('#redo').click();
  assert.deepEqual(await pixel(page, 1500, rows.at(-1)), black);
  await page.locator('#save[data-paint-react]').click();
  await page.locator('#exportDialog[data-paint-modal]').waitFor();
  await page.locator('#exportFormat').selectOption('image/png');
  await page.locator('#exportWidth').fill(String(width));
  await page.locator('#exportHeight').fill(String(height));
  const download = page.waitForEvent('download');
  await page.locator('#exportConfirm').click();
  const png = await readFile(await (await download).path());
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), width);
  assert.equal(png.readUInt32BE(20), height);
  return { bytes: png.length, width, height };
}
