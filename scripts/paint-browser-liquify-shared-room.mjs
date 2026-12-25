import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { liquifyRaster } from './paint-browser-liquify-shared.mjs';

async function inFixtureRoom(browser, url, content, options, run) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    await page.addScriptTag({ content });
    await page.evaluate(async (settings) => {
      window.paintV3Fixture = await window.PaintV3Harness.attach(settings);
    }, options);
    const snapshot = () => page.evaluate(() => window.paintV3Fixture.snapshot());
    const waitRevision = (revision) =>
      page.waitForFunction((expected) => {
        const state = window.paintV3Fixture.snapshot().status;
        return state.revision === expected && state.phase === 'ready' && !state.busy && !state.pending;
      }, revision);
    await waitRevision(1);
    await run(page, snapshot, waitRevision);
    await page.evaluate(() => window.paintV3Fixture.leave());
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

async function paintPreview(page, dialog) {
  await page.locator('#liquify').click();
  await dialog.getByLabel('Mode').selectOption('bloat');
  const host = dialog.getByRole('application', { name: 'Image to reshape' });
  await host.focus();
  for (const key of ['Space', 'ArrowRight', 'Space']) await page.keyboard.press(key);
  return host
    .locator('canvas')
    .evaluate((canvas) => [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data]);
}

export async function verifyV3SharedLiquify(browser, url, content) {
  await inFixtureRoom(browser, url, content, { patterned: true }, async (page, snapshot, waitRevision) => {
    const dialog = page.getByRole('dialog', { name: 'Liquify' });
    const apply = dialog.getByRole('button', { name: 'Apply', exact: true });
    const before = await liquifyRaster(page);
    const preview = await paintPreview(page, dialog);
    assert.notDeepEqual(preview, before);

    await page.evaluate(() => window.paintV3Fixture.pause());
    try {
      await apply.click();
      await page.waitForFunction(() => window.paintV3Fixture.snapshot().status.busy);
      assert.deepEqual(await liquifyRaster(page), preview, 'The finished edit shows before the service confirms it');
      assert.equal((await snapshot()).commits, 0);
    } finally {
      await page.evaluate(() => window.paintV3Fixture.resume());
    }
    await waitRevision(2);
    await dialog.waitFor({ state: 'detached' });
    assert.deepEqual(await liquifyRaster(page), preview);
    assert.equal((await snapshot()).rasterOperations, 1);
    const undo = page.locator('#undo');
    await undo.click();
    await waitRevision(3);
    assert.deepEqual(await liquifyRaster(page), before, 'Undo restores exact room pixels');
    assert.equal(await undo.isDisabled(), true, 'Liquify creates one author-local Undo entry');
    await page.locator('#redo').click();
    await waitRevision(4);
    assert.deepEqual(await liquifyRaster(page), preview, 'Redo restores the exact warped result');

    await paintPreview(page, dialog);
    await page.evaluate(() => window.paintV3Fixture.peerRaster());
    await waitRevision(5);
    const peer = await liquifyRaster(page);
    assert.notDeepEqual(peer, preview);
    await apply.click();
    await dialog.getByRole('alert').filter({ hasText: 'This preview can no longer be edited.' }).waitFor();
    assert.equal(await apply.isDisabled(), true);
    assert.deepEqual(await liquifyRaster(page), peer);
    assert.equal((await snapshot()).commits, 3, 'The stale preview sends no write after the peer update');
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await dialog.waitFor({ state: 'detached' });
  });

  for (const [options, reason] of [
    [{ role: 'viewer' }, 'View only. Ask the project owner for editing access.'],
    [{ locked: true }, 'Select a visible, unlocked raster layer.'],
  ]) {
    await inFixtureRoom(browser, url, content, options, async (page, snapshot) => {
      await page.locator('#liquify').click();
      await page.getByRole('status').filter({ hasText: reason }).waitFor();
      assert.equal(await page.getByRole('dialog', { name: 'Liquify' }).count(), 0);
      assert.equal((await snapshot()).commits, 0);
    });
  }
}
