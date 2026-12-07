import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';

export async function verifyCompositionRecords(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    await f.page.locator('#colorCorrectionTarget').selectOption('composition');
    await f.open();
    await f.editExposure(0.4);
    const first = await f.save();
    const one = await f.pixel(120, 30);
    await f.open();
    await f.dialog().getByRole('button', { name: 'Duplicate adjustment' }).click();
    await f.page.locator('[data-correction-target="composition"][data-correction-mode="duplicate"]').waitFor();
    await f.dialog().getByRole('button', { name: 'Apply', exact: true }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    assert.ok((await f.pixel(120, 30))[0] > one[0]);
    const two = await f.save();
    assert.equal(two.compositionCorrection.records.length, 2);
    const ids = two.compositionCorrection.records.map((record) => record.id);
    assert.equal(ids[0], first.compositionCorrection.records[0].id);
    assert.notEqual(ids[0], ids[1]);
    await f.open();
    await f.dialog().getByRole('button', { name: 'Move adjustment up' }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    assert.deepEqual(
      (await f.save()).compositionCorrection.records.map((record) => record.id),
      ids.slice().reverse(),
    );
    await f.open();
    await f.dialog().getByRole('button', { name: 'Remove adjustment' }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    assert.equal((await f.save()).compositionCorrection.records.length, 1);
    await f.open();
    await f.dialog().getByRole('button', { name: 'Remove adjustment' }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    assert.equal((await f.save()).version, 1);
    await f.page.locator('#undo').click();
    assert.deepEqual(await f.pixel(120, 30), one);
    await f.page.locator('#colorCorrectionTarget').selectOption('layer');
    await f.open();
    assert.equal(await f.dialog().getAttribute('data-correction-target'), 'layer');
    await f.editExposure(0.3);
    const both = await f.save();
    assert.equal(both.version, 3);
    assert.equal(both.compositionCorrection.records.length, 1);
    assert.equal(both.layers[0].colorCorrection.recipe.values.exposure, 0.3);
    console.log('P25 composition record duplication, reorder, removal and target switching passed');
  } finally {
    await f.page.close();
  }
}
