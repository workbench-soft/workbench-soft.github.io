import assert from 'node:assert/strict';
import { createPointerInput, takePointers } from './paint-browser-pen-input.mjs';
import { readRaster } from './paint-browser-retouch-raster.mjs';

const path = [266, 263, 260, 256].map((x) => ({ x, y: 157 }));

/** The Liquify dialog takes a pen as it takes a mouse, at any pressure. */
export async function verifyPenLiquify(page) {
  const undo = page.locator('#undo');
  const before = await readRaster(page);
  const results = [];
  for (const [pointerType, force] of [
    ['mouse', 0.5],
    ['pen', 0.1],
    ['pen', 1],
  ]) {
    await page.locator('#liquify').click();
    const dialog = page.getByRole('dialog', { name: 'Liquify' });
    const canvas = dialog.getByRole('application', { name: 'Image to reshape' }).locator('canvas').first();
    await canvas.waitFor();
    const stroke = await createPointerInput(page, canvas);
    await takePointers(page);
    await stroke(pointerType, path, [force]);
    assert.deepEqual((await takePointers(page)).types, [pointerType], 'The dialog gets the pointer');
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    await dialog.waitFor({ state: 'detached' });
    results.push((await readRaster(page)).data);
    await undo.click();
    assert.ok((await readRaster(page)).data.equals(before.data), 'Undo restores every byte');
    assert.equal(await undo.isDisabled(), true, 'Apply is one history entry');
  }
  const [mouse, light, full] = results;
  assert.ok(!mouse.equals(before.data), 'The push changes the face');
  assert.ok(light.equals(mouse) && full.equals(mouse), 'A pen push equals a mouse push');
  return { tool: 'liquify', pressureSeen: { light: 0.1, full: 1 } };
}
