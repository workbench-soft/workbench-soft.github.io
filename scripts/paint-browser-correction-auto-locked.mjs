import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { autoProbe, observeAutoWorker } from './paint-browser-correction-auto-probe.mjs';
import { openLockedAutoFixture } from './paint-browser-correction-auto-locked-fixture.mjs';

const preview = 'canvas[aria-label="Layer preview: Before / After"]';

async function runLockedAuto(browser, url, mode) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    locale: 'en-US',
  });
  const read = (selector) => page.locator(selector).evaluate((canvas) => canvas.toDataURL());
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await openLockedAutoFixture(page);
    const original = await read('#image');
    await page.locator('#colorCorrection').click();
    const dialog = page.getByRole('dialog', { name: 'Color correction' });
    await dialog.waitFor();
    await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
    await dialog.getByRole('button', { name: 'Reset all', exact: true }).click();
    await observeAutoWorker(page, mode);
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    const lock = dialog.getByRole('checkbox', { name: 'Keep during Auto: Exposure (EV)', exact: true });
    await exposure.fill('0.5');
    await exposure.blur();
    await lock.check();
    await dialog.getByRole('button', { name: 'After', exact: true }).click();
    await page.waitForFunction((selector) => {
      const canvas = document.querySelector(selector);
      return (
        canvas?.getAttribute('aria-busy') === 'false' &&
        canvas.getContext('2d').getImageData(256, 0, 1, 1).data[2] === 252
      );
    }, preview);
    await dialog.getByRole('button', { name: 'Professional auto color correction', exact: true }).click();
    await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
    assert.equal(await exposure.inputValue(), '0.5');
    assert.equal(await lock.isChecked(), true);
    const temperature = Number(
      await dialog.getByRole('spinbutton', { name: 'Temperature — Value', exact: true }).inputValue(),
    );
    assert.ok(temperature > -45 && temperature < 0, 'Auto retains a bounded nonzero correction');
    await page.waitForFunction((selector) => {
      const canvas = document.querySelector(selector);
      return (
        canvas?.getAttribute('aria-busy') === 'false' &&
        canvas.getContext('2d').getImageData(256, 0, 1, 1).data[2] > 252
      );
    }, preview);
    const highlight = await page
      .locator(preview)
      .evaluate((canvas) => [...canvas.getContext('2d').getImageData(256, 0, 1, 1).data]);
    assert.ok(highlight[2] < 255, 'Auto must not clip the previously unclipped highlight');
    const corrected = await read(preview);
    assert.equal(await read('#image'), original, 'preview cannot mutate the source');
    const probe =
      mode === 'normal' ? { created: 1, terminated: 1, replies: 1 } : { created: 1, terminated: 0, replies: 0 };
    assert.deepEqual(await autoProbe(page), probe);
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await read('#image'), corrected);
    await page.locator('#undo').click();
    assert.equal(await read('#image'), original);
    await page.locator('#redo').click();
    assert.equal(await read('#image'), corrected);
    const downloading = page.waitForEvent('download');
    await page.locator('#projectSave').click();
    const saved = JSON.parse((await readFile(await (await downloading).path())).toString());
    const recipe = saved.layers[0].colorCorrection.recipe;
    assert.equal(recipe.values.exposure, 0.5);
    assert.equal(recipe.values.temperature, temperature);
    return { corrected, recipe, highlight };
  } finally {
    await page.close();
  }
}

export async function verifyLockedAutoHeadroom(browser, url) {
  const worker = await runLockedAuto(browser, url, 'normal');
  const fallback = await runLockedAuto(browser, url, 'unavailable');
  assert.deepEqual(fallback, worker, 'Worker and CPU fallback must agree on pixels and editable settings');
  console.log('Locked Auto: exact Worker/fallback preview, highlight, Apply, Undo/Redo and saved recipe passed');
}
