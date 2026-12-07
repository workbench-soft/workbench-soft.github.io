import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';

export async function verifyCompositionBake(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const project = {
      ...f.project,
      active: 1,
      layers: [f.project.layers[0], { ...f.project.layers[0], name: 'Overlay', opacity: 0.35 }],
    };
    await f.load(project);
    await f.page.locator('#colorCorrectionTarget').selectOption('composition');
    await f.open();
    await f.editExposure(0.5);
    const before = await f.save();
    const adjusted = await f.pixel(120, 30);
    for (const patch of [{ locked: true }, { visible: false }]) {
      await f.load({ ...before, layers: [before.layers[0], { ...before.layers[1], ...patch }] });
      await f.open();
      assert.equal(await f.dialog().getByRole('button', { name: 'Bake adjustments', exact: true }).isDisabled(), true);
      assert.equal(
        await f.dialog().getByText('Show and unlock every layer to bake the composition.').isVisible(),
        true,
      );
      await f.dialog().getByRole('button', { name: 'Cancel', exact: true }).click();
      await f.dialog().waitFor({ state: 'hidden' });
    }
    await f.load(before);
    await f.open();
    await f.dialog().getByRole('button', { name: 'Bake adjustments', exact: true }).click();
    await f.audit('Explicit composition flatten confirmation');
    await f.dialog().getByRole('button', { name: 'Bake now', exact: true }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    assert.deepEqual(await f.pixel(120, 30), adjusted);
    const baked = await f.save();
    assert.equal(baked.version, 1);
    assert.equal(baked.layers.length, 1);
    assert.equal(baked.layers[0].name, 'Flattened composition');
    assert.equal(baked.layers[0].opacity, 1);
    assert.equal(baked.layers[0].blend, 'source-over');
    assert.equal(baked.compositionCorrection, undefined);
    await f.page.locator('#undo').click();
    assert.deepEqual(await f.save(), before);
    assert.deepEqual(await f.pixel(120, 30), adjusted);
    await f.page.locator('#redo').click();
    assert.deepEqual(await f.save(), baked);
    await f.load(baked);
    assert.deepEqual(await f.pixel(120, 30), adjusted);
    console.log('P25 explicit composition bake, protected layers, pixels, undo/redo and project reopen passed');
  } finally {
    await f.page.close();
  }
}
