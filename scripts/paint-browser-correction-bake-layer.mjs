import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

export async function verifyLayerCorrectionBake(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    await f.addTwo();
    const before = await f.save();
    const adjusted = await f.pixel(120, 30);
    await f.open();
    const bake = f.dialog().getByRole('button', { name: 'Bake adjustments', exact: true });
    await bake.click();
    const confirmation = f.dialog().getByRole('group', { name: 'Bake adjustments' });
    await confirmation.waitFor();
    await f.audit('Explicit layer bake confirmation');
    await confirmation.getByRole('button', { name: 'Cancel', exact: true }).click();
    await confirmation.waitFor({ state: 'hidden' });
    assert.deepEqual(await f.pixel(120, 30), adjusted);
    await bake.click();
    await confirmation.getByRole('button', { name: 'Bake now', exact: true }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    assert.deepEqual(await f.pixel(120, 30), adjusted);
    const baked = await f.save();
    assert.equal(baked.version, 1);
    assert.equal(baked.layers.length, before.layers.length);
    assert.equal(baked.layers[0].colorCorrection, undefined);
    assert.notEqual(baked.layers[0].png, before.layers[0].png);
    assert.equal(baked.layers[0].opacity, before.layers[0].opacity);
    assert.equal(baked.layers[0].blend, before.layers[0].blend);
    await f.page.locator('#undo').click();
    assert.deepEqual(await f.pixel(120, 30), adjusted);
    const undo = await f.save();
    assert.deepEqual(undo.layers[0].colorCorrection, before.layers[0].colorCorrection);
    await assertSamePng(f.page, undo.layers[0].png, before.layers[0].png);
    await f.page.locator('#redo').click();
    assert.deepEqual(await f.save(), baked);
    await f.load(baked);
    assert.deepEqual(await f.pixel(120, 30), adjusted);
    console.log('P25 explicit layer adjustment bake, pixels, confirmation, undo/redo and project reopen passed');
  } finally {
    await f.page.close();
  }
}
