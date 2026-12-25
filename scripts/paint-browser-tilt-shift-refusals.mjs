import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { readRaster } from './paint-browser-retouch-raster.mjs';

export async function verifyTiltShiftRefusal(page, reason) {
  const before = await readRaster(page);
  await page.locator('#tiltShift').click();
  await page.getByRole('status').filter({ hasText: reason }).waitFor();
  assert.equal(await page.getByRole('dialog', { name: 'Tilt Shift' }).count(), 0, reason);
  assert.ok((await readRaster(page)).data.equals(before.data), 'A refusal keeps every byte');
}

/** Tilt Shift says why it does not open with a selection. The version 2 room test covers shared rooms. */
export async function verifyTiltShiftRefusals(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    await page.locator('.tools[data-paint-react] [data-tool="rectSelect"]').click();
    await drag(page, { x: 100, y: 100 }, { x: 300, y: 260 });
    await verifyTiltShiftRefusal(page, 'Clear the selection to use Tilt Shift.');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
