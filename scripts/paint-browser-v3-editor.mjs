import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';
import { verifyV3RasterGestures } from './paint-browser-v3-raster.mjs';
import { verifyLiquifyAfterLeaving } from './paint-browser-liquify-shared.mjs';
import { verifyV3SharedLiquify } from './paint-browser-liquify-shared-room.mjs';

export async function verifyV3Editor(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const local = await f.pixel(120, 30);
    const result = await build({
      entryPoints: ['scripts/paint-browser-v3-harness.ts'],
      bundle: true,
      write: false,
      format: 'iife',
      globalName: 'PaintV3Harness',
      platform: 'browser',
      target: 'es2022',
    });
    await f.page.addScriptTag({ content: result.outputFiles[0].text });
    await f.page.evaluate(async () => {
      Reflect.set(window, 'paintV3Fixture', await Reflect.get(window, 'PaintV3Harness').attach());
    });
    const snapshot = () => f.page.evaluate(() => Reflect.get(window, 'paintV3Fixture').snapshot());
    const waitRevision = (revision) =>
      f.page.waitForFunction((expected) => {
        const state = Reflect.get(window, 'paintV3Fixture').snapshot().status;
        return state.revision === expected && state.phase === 'ready' && !state.busy && !state.pending;
      }, revision);
    await waitRevision(1);
    const original = await f.pixel(8, 4);
    await f.open();
    await f.audit('Shared colour correction dialog');
    assert.equal(await f.dialog().getByRole('button', { name: 'Bake adjustment' }).count(), 0);
    await f.editExposure(0.5);
    await waitRevision(2);
    const corrected = await f.pixel(8, 4);
    assert.ok(corrected[0] > original[0], 'confirmed layer correction changes actual display pixels');
    assert.equal((await snapshot()).correction.layers.length, 1);
    await f.page.locator('#undo').click();
    await waitRevision(3);
    assert.deepEqual(await f.pixel(8, 4), original);
    await f.page.locator('#redo').click();
    await waitRevision(4);
    assert.deepEqual(await f.pixel(8, 4), corrected);
    await f.page.locator('#colorCorrectionTarget').selectOption('composition');
    await f.open();
    await f.editExposure(0.5);
    await waitRevision(5);
    assert.ok((await f.pixel(8, 4))[0] > corrected[0]);
    assert.equal((await snapshot()).correction.composition.records.length, 1);
    assert.equal((await snapshot()).commits, 4);
    await verifyV3RasterGestures(f, snapshot, waitRevision);
    await f.page.evaluate(() => Reflect.get(window, 'paintV3Fixture').leave());
    assert.deepEqual(await f.pixel(120, 30), local, 'leaving restores local canvas');
    await verifyLiquifyAfterLeaving(f.page);
    await verifyV3SharedLiquify(browser, url, result.outputFiles[0].text);
    console.log('P25 v3 real editor layer/composition correction, durable history and local restoration passed');
  } finally {
    await f.page.close();
  }
}
