import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

function exposureRecipe(exposure) {
  return {
    version: 1,
    strength: 100,
    values: {
      exposure,
      brightness: 0,
      contrast: 0,
      highlights: 0,
      shadows: 0,
      whites: 0,
      blacks: 0,
      temperature: 0,
      tint: 0,
      saturation: 0,
      vibrance: 0,
    },
  };
}

export async function verifyCompositionProject(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const original = await f.pixel(120, 30);
    const adjustment = { id: '1'.repeat(32), enabled: true, recipe: exposureRecipe(1) };
    const project = {
      ...f.project,
      version: 3,
      compositionCorrection: { version: 3, records: [adjustment] },
    };
    await f.load(project);
    const corrected = await f.pixel(120, 30);
    assert.ok(corrected[0] > original[0]);
    assert.equal(corrected[3], original[3]);
    const saved = await f.save();
    assert.equal(saved.version, 3);
    await assertSamePng(f.page, saved.layers[0].png, f.project.layers[0].png);
    assert.equal(saved.compositionCorrection.records[0].id, adjustment.id);
    assert.equal(saved.compositionCorrection.records[0].recipe.values.exposure, 1);
    await f.open();
    await f.editExposure(0.4);
    const both = await f.pixel(120, 30);
    assert.ok(both[0] > corrected[0]);
    await f.page.locator('#undo').click();
    assert.deepEqual(await f.pixel(120, 30), corrected);
    await f.page.locator('#redo').click();
    assert.deepEqual(await f.pixel(120, 30), both);
    const bothSaved = await f.save();
    assert.equal(bothSaved.version, 3);
    await assertSamePng(f.page, bothSaved.layers[0].png, f.project.layers[0].png);
    assert.deepEqual(bothSaved.compositionCorrection, saved.compositionCorrection);
    assert.equal(bothSaved.layers[0].colorCorrection.recipe.values.exposure, 0.4);
    await f.load(bothSaved);
    assert.deepEqual(await f.pixel(120, 30), both);
    await f.load({
      ...project,
      compositionCorrection: { version: 3, records: [{ ...adjustment, enabled: false }] },
    });
    assert.deepEqual(await f.pixel(120, 30), original);
    await f.load(f.project);
    assert.deepEqual(await f.pixel(120, 30), original);
    assert.equal((await f.save()).version, 1);
    console.log('P25 composition project, layer edits, undo/redo, disabled stack and legacy reopen passed');
  } finally {
    await f.page.close();
  }
}
