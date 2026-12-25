import assert from 'node:assert/strict';
import { readRaster } from './paint-browser-retouch-raster.mjs';

const fields = { size: 'Brush size', strength: 'Strength', feather: 'Soft edge' };

/** Pushes once in the Liquify dialog and applies. Returns the new pixels and those after Undo. */
export async function pushFace(page, brush, { from, to }) {
  await page.locator('#liquify').click();
  const dialog = page.getByRole('dialog', { name: 'Liquify' });
  const canvas = dialog.getByRole('application', { name: 'Image to reshape' }).locator('canvas').first();
  await canvas.waitFor();
  for (const [key, label] of Object.entries(fields))
    await dialog.getByRole('slider', { name: label }).fill(String(brush[key]));
  const box = await canvas.boundingBox();
  const size = await canvas.evaluate(({ width, height }) => ({ width, height }));
  const point = ({ x, y }) => [
    box.x + ((x + 0.5) * box.width) / size.width,
    box.y + ((y + 0.5) * box.height) / size.height,
  ];
  await page.mouse.move(...point(from));
  await page.mouse.down();
  await page.mouse.move(...point(to), { steps: 5 });
  await page.mouse.up();
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  const after = await readRaster(page);
  const undo = page.locator('#undo');
  await undo.click();
  const undone = await readRaster(page);
  assert.equal(await undo.isDisabled(), true, 'Apply is one history entry');
  await page.locator('#redo').click();
  assert.ok((await readRaster(page)).data.equals(after.data), 'Redo restores every byte');
  await undo.click();
  return { after, undone };
}
