import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { autoProbe, observeAutoWorker } from './paint-browser-correction-auto-probe.mjs';
import { openLockedAutoFixture } from './paint-browser-correction-auto-locked-fixture.mjs';

const preview = 'canvas[aria-label="Layer preview: Before / After"]';

function waitHighlight(page, channel) {
  return page.waitForFunction((expected) => {
    const canvas = document.querySelector('canvas[aria-label="Layer preview: Before / After"]');
    return (
      canvas?.getAttribute('aria-busy') === 'false' &&
      canvas.getContext('2d').getImageData(256, 0, 1, 1).data[0] === expected
    );
  }, channel);
}

async function runScenario(browser, url, mode, { shade, before, after, ev }) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    locale: 'en-US',
  });
  const read = (selector) => page.locator(selector).evaluate((canvas) => canvas.toDataURL());
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await openLockedAutoFixture(page, shade);
    const original = await read('#image');
    await page.locator('#colorCorrection').click();
    const dialog = page.getByRole('dialog', { name: 'Color correction' });
    await dialog.waitFor();
    await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
    await dialog.getByRole('button', { name: 'Reset all', exact: true }).click();
    await observeAutoWorker(page, mode);
    const contrast = dialog.getByRole('spinbutton', { name: 'Contrast — Value', exact: true });
    const lock = dialog.getByRole('checkbox', { name: 'Keep during Auto: Contrast', exact: true });
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await contrast.fill('50');
    await contrast.blur();
    await lock.check();
    await dialog.getByRole('button', { name: 'After', exact: true }).click();
    await waitHighlight(page, before);
    await dialog.getByRole('button', { name: 'Professional auto color correction', exact: true }).click();
    await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
    assert.equal(await contrast.inputValue(), '50');
    assert.equal(await lock.isChecked(), true);
    assert.equal(await exposure.inputValue(), String(ev));
    const result = dialog.getByRole('status').filter({
      has: page.locator('summary').filter({ hasText: 'Last Auto changes' }),
    });
    const reasons = (await result.locator('p.guide').innerText()).split(' · ');
    assert.ok(reasons.includes('Adjusted highlight headroom'), 'Auto must explain the headroom limit');
    assert.equal(reasons.includes('Adjusted exposure'), ev > 0, 'Exposure reason matches the displayed gain');
    await waitHighlight(page, after);
    if (ev === 0) {
      const shadow = await page
        .locator(preview)
        .evaluate((canvas) => [...canvas.getContext('2d').getImageData(64, 0, 1, 1).data]);
      assert.deepEqual(shadow, [35, 35, 35, 255], 'ready preview includes the new shadow recovery');
    }
    const corrected = await read(preview);
    assert.equal(await read('#image'), original, 'preview leaves the source untouched');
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
    assert.equal(recipe.values.exposure, ev);
    assert.equal(recipe.values.contrast, 50);
    return { corrected, recipe };
  } finally {
    await page.close();
  }
}

export async function verifyLockedAutoExposure(browser, url) {
  for (const scenario of [
    { shade: 220, before: 244, after: 252, ev: 0.1 },
    { shade: 224, before: 249, after: 249, ev: 0 },
  ]) {
    const worker = await runScenario(browser, url, 'normal', scenario);
    const fallback = await runScenario(browser, url, 'unavailable', scenario);
    assert.deepEqual(fallback, worker, 'Auto exposure Worker and fallback agree');
  }
  console.log('Locked contrast: reduced/zero Auto exposure, headroom reasons, exact history and Worker parity passed');
}
