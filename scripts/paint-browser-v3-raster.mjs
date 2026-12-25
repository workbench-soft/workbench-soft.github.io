import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';

export async function verifyV3RasterGestures(f, snapshot, waitRevision) {
  const { page } = f;
  const before = await f.pixel(8, 4);
  let painted;
  await page.locator('[data-tool="brush"]').click();
  await page.evaluate(() => Reflect.get(window, 'paintV3Fixture').pause());
  try {
    await drag(page, { x: 5, y: 4 }, { x: 10, y: 4 });
    await page.waitForFunction(() => Reflect.get(window, 'paintV3Fixture').snapshot().status.busy);
    painted = await f.pixel(8, 4);
    assert.notDeepEqual(painted, before, 'The finished stroke shows before the service confirms it');
    assert.equal((await snapshot()).commits, 4);
    assert.equal(await page.locator('[data-tool="brush"]').getAttribute('aria-pressed'), 'true');
    await drag(page, { x: 5, y: 4 }, { x: 10, y: 4 });
    assert.equal((await snapshot()).commits, 4, 'second stroke cannot start while the first is pending');
  } finally {
    await page.evaluate(() => Reflect.get(window, 'paintV3Fixture').resume());
  }
  await waitRevision(6);
  assert.deepEqual(await f.pixel(8, 4), painted, 'The confirmation keeps the pixels');
  assert.equal((await snapshot()).rasterOperations, 1);
  assert.equal((await snapshot()).correction.layers.length, 1);
  assert.equal((await snapshot()).correction.composition.records.length, 1);
  await page.locator('#undo').click();
  await waitRevision(7);
  assert.deepEqual(await f.pixel(8, 4), before);
  await page.locator('#redo').click();
  await waitRevision(8);
  assert.deepEqual(await f.pixel(8, 4), painted);
  assert.equal((await snapshot()).rasterOperations, 3);
  await f.audit('V3 shared raster editing');
  console.log('P25 v3 real pointer stroke, pending guard, correction preservation and mixed history passed');
}
