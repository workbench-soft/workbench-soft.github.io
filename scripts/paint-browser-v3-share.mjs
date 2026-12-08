import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';

export async function verifyV3Share(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const original = await f.pixel(120, 30);
    const project = await f.addTwo();
    const layer = project.layers[0].colorCorrection;
    const mask = {
      format: 'alpha8',
      x: 0,
      y: 0,
      width: 2,
      height: 2,
      data: Buffer.from([0, 64, 128, 255]).toString('base64'),
    };
    layer.records[0].mask = mask;
    layer.records[1].enabled = false;
    project.version = 3;
    project.compositionCorrection = { version: 3, records: [{ ...layer.records[1], enabled: true }] };
    await f.load(project);
    const corrected = await f.pixel(120, 30);
    assert.notDeepEqual(corrected, original);
    const result = await build({
      entryPoints: ['scripts/paint-browser-v3-share-harness.ts'],
      bundle: true,
      write: false,
      format: 'iife',
      globalName: 'PaintV3ShareHarness',
      platform: 'browser',
      target: 'es2022',
    });
    await f.page.addScriptTag({ content: result.outputFiles[0].text });
    const shared = await f.page.evaluate(() => Reflect.get(window, 'PaintV3ShareHarness').capture());
    assert.equal(shared.legacy.reason, 'unsupported');
    assert.equal(shared.preview.reason, undefined);
    assert.equal(shared.preview.adjustments, 3);
    assert.equal(shared.preview.correctionMasks, 1);
    assert.equal(shared.preview.correctionMaskBytes, 16);
    assert.equal(shared.assets, 2);
    assert.deepEqual(shared.pixel, original);
    assert.deepEqual(shared.layer, layer);
    assert.deepEqual(shared.composition, project.compositionCorrection);
    assert.deepEqual(await f.pixel(120, 30), corrected);
    console.log(
      'P25 corrected source share: real editor, unbaked pixels, disabled records and exact feather mask passed',
    );
  } finally {
    await f.page.close();
  }
}
