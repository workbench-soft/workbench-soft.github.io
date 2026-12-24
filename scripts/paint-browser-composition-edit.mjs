import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

export async function verifyCompositionEditing(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const upper = await f.page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#304060';
      ctx.fillRect(0, 0, 256, 64);
      return canvas.toDataURL('image/png');
    });
    const project = {
      ...f.project,
      active: 1,
      layers: [
        f.project.layers[0],
        { ...f.project.layers[0], name: 'Top layer', png: upper, opacity: 0.5, locked: true },
      ],
    };
    await f.load(project);
    const original = await f.pixel(120, 30);
    const target = f.page.locator('#colorCorrectionTarget');
    assert.equal(await target.inputValue(), 'layer');
    await target.selectOption('composition');
    await f.open();
    assert.equal(await f.dialog().getAttribute('data-correction-target'), 'composition');
    await f.audit('Whole-composition adjustment dialog');
    const preview = f.dialog().getByRole('img', { name: 'Composition preview: Before / After' });
    await preview.waitFor();
    await f.page.waitForFunction((expected) => {
      const canvas = document.querySelector('[aria-label="Composition preview: Before / After"]');
      return (
        canvas?.getAttribute('aria-busy') === 'false' &&
        canvas.width === 256 &&
        [...canvas.getContext('2d').getImageData(120, 30, 1, 1).data].every((value, index) => value === expected[index])
      );
    }, original);
    assert.deepEqual(
      await preview.evaluate((canvas) => [...canvas.getContext('2d').getImageData(120, 30, 1, 1).data]),
      original,
    );
    await f.editExposure(0.5);
    const corrected = await f.pixel(120, 30);
    assert.ok(corrected[0] > original[0]);
    assert.equal(corrected[3], original[3]);
    const saved = await f.save();
    assert.equal(saved.version, 3);
    assert.equal(saved.compositionCorrection.records.length, 1);
    assert.equal(saved.compositionCorrection.records[0].recipe.values.exposure, 0.5);
    await assertSamePng(f.page, saved.layers[0].png, project.layers[0].png);
    await assertSamePng(f.page, saved.layers[1].png, project.layers[1].png);
    assert.equal(saved.layers[1].colorCorrection, undefined);
    assert.equal(saved.layers[1].locked, true);
    await f.page.locator('#undo').click();
    assert.deepEqual(await f.pixel(120, 30), original);
    await f.page.locator('#redo').click();
    assert.deepEqual(await f.pixel(120, 30), corrected);
    await f.open();
    const input = f.dialog().getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    assert.equal(await input.inputValue(), '0.5');
    await input.fill('1.5');
    await input.blur();
    await f.dialog().getByRole('button', { name: 'Cancel', exact: true }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    assert.deepEqual(await f.pixel(120, 30), corrected);
    await f.load(saved);
    assert.deepEqual(await f.pixel(120, 30), corrected);
    console.log('P25 interactive composition editing, locked layer, preview, undo/redo, cancel and reopen passed');
  } finally {
    await f.page.close();
  }
}
