import assert from 'node:assert/strict';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { drag } from './paint-browser-move.mjs';

/** Opens a one-layer project whose RGBA pixels come from color(x, y). */
export async function openRetouchRaster(page, { width, height, color, tool }) {
  const rgba = Array.from({ length: width * height }, (_, i) => color(i % width, Math.floor(i / width))).flat();
  const png = await page.evaluate(
    ({ width, height, rgba }) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba), width, height), 0, 0);
      return canvas.toDataURL();
    },
    { width, height, rgba },
  );
  const layer = { name: 'Retouch', png, visible: true, locked: false, opacity: 1, blend: 'source-over' };
  const project = { format: 'workbench-paint', version: 1, width, height, active: 0, layers: [layer] };
  await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
  await chooseRetouchTool(page, tool);
  await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor({ timeout: 15000 });
}

export async function chooseRetouchTool(page, tool) {
  await page.locator(`.tools[data-paint-react] [data-tool="${tool}"]`).click();
}

export async function setRetouchBrush(page, settings) {
  for (const [id, value] of Object.entries(settings)) await page.locator('#' + id).fill(String(value));
}

/** Sends the pixels as base64, since a number array is slow to pass from the page. */
export async function readRaster(page) {
  const { width, bytes } = await page.locator('#image').evaluate((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let text = '';
    for (let i = 0; i < data.length; i += 8192) text += String.fromCharCode(...data.subarray(i, i + 8192));
    return { width: canvas.width, bytes: btoa(text) };
  });
  const data = Buffer.from(bytes, 'base64');
  return { width, data, at: (x, y) => [...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)] };
}

const same = (a, b) => a.data.equals(b.data);
/** Draws one stroke, proves it is one exact history entry, and leaves it undone. */
export async function measureStroke(page, settings, from, to = from) {
  const undo = page.locator('#undo');
  await setRetouchBrush(page, settings);
  const before = await readRaster(page);
  assert.equal(await undo.isDisabled(), true, 'Each measured stroke starts without history');
  await drag(page, from, to);
  const after = await readRaster(page);
  assert.ok(!same(after, before), 'The stroke changes the image');
  await undo.click();
  assert.ok(same(await readRaster(page), before), 'Undo restores every byte');
  assert.equal(await undo.isDisabled(), true, 'One stroke is one history entry');
  await page.locator('#redo').click();
  assert.ok(same(await readRaster(page), after), 'Redo restores every byte');
  await undo.click();
  return after;
}

/** A zero-strength stroke keeps the pixels, the Undo state and a pending Redo. */
export async function assertZeroStrength(page, from, to) {
  const before = await readRaster(page);
  const redo = await page.locator('#redo').isEnabled();
  await setRetouchBrush(page, { strength: 0 });
  await drag(page, from, to);
  assert.ok(same(await readRaster(page), before), 'Zero strength leaves every byte alone');
  assert.equal(await page.locator('#undo').isDisabled(), true, 'Zero strength adds no history');
  assert.equal(await page.locator('#redo').isEnabled(), redo, 'Zero strength keeps the pending Redo');
}
