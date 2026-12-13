import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import { abortNextRecentRefresh } from './paint-browser-recent-refresh-failure.mjs';
import { openAdmissionFile, readAdmissionPixels } from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';
import {
  abortNextRecentDeletion,
  readDeletionRecords,
  rejectNextRecentCompanionDelete,
  seedDeletionRecords,
} from './paint-browser-recent-delete-fixture.mjs';

async function confirmRemoval(page, button) {
  page.once('dialog', (prompt) => prompt.accept());
  await button.click();
}

async function expectFailedRemoval(page, dialog, target, remove, records) {
  await confirmRemoval(page, remove);
  await dialog.getByText('Could not remove this project. Try again.', { exact: true }).waitFor();
  assert.equal(await target.isVisible(), true);
  assert.deepEqual(await readDeletionRecords(page), records);
}

export async function verifyRecentDeletionFailure(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const fixture = await projectAdmissionFixture(page);
    await openAdmissionFile(page, fixture, 'active-artwork.paint.json');
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally: active-artwork.paint.json.'),
    );
    const active = await durableRecord(page);
    const pixels = await readAdmissionPixels(page);
    const status = page.locator('#recoveryStatus');
    const saved = await status.textContent();
    await seedDeletionRecords(page, fixture);
    const before = await readDeletionRecords(page);
    assert.ok(before.every((record) => record !== null));
    await page.locator('#recentFiles').click();
    const dialog = page.locator('#recoveryPanel');
    const target = dialog.getByRole('button', { name: 'Open Removal target' });
    const remove = dialog.getByRole('button', { name: 'Remove Removal target' });
    await target.waitFor();
    await abortNextRecentDeletion(page);
    await expectFailedRemoval(page, dialog, target, remove, before);
    assert.equal(await status.textContent(), saved);

    await dialog.locator('#recoveryEnabled').uncheck();
    const paused = 'Autosave paused. Existing recent projects are retained.';
    await page.waitForFunction((text) => document.querySelector('#recoveryStatus').textContent === text, paused);
    await rejectNextRecentCompanionDelete(page);
    await expectFailedRemoval(page, dialog, target, remove, before);
    assert.equal(await page.evaluate(() => window.paintRecentCompanionFailedAfterDelete), true);
    assert.equal(await status.textContent(), paused);
    await abortNextRecentRefresh(page);
    await confirmRemoval(page, remove);
    await target.waitFor({ state: 'detached' });
    await dialog.getByText('Recent project removed.', { exact: true }).waitFor();
    assert.deepEqual(await readDeletionRecords(page), [null, null, ...before.slice(2)]);
    assert.equal(await dialog.getByRole('button', { name: 'Open Untouched artwork' }).isVisible(), true);
    assert.equal(await status.textContent(), paused);
    for (const expected of ['Could not load Recent. Reopen to retry.', '']) {
      await dialog.locator('#recentClose').click();
      await page.locator('#recentFiles').click();
      await page.waitForFunction((text) => document.querySelector('#recentMessage').textContent === text, expected);
      assert.equal(await target.count(), 0);
      assert.equal(await status.textContent(), paused);
    }
    assert.deepEqual(await durableRecord(page), active);
    assert.deepEqual(await readAdmissionPixels(page), pixels);
    assert.deepEqual(errors, []);
    console.log('Paint Recent deletion abort preserves exact recovery records and supports retry');
    console.log('Paint committed Recent deletion survives native refresh abort');
    console.log('Paint Recent companion deletion failure and refresh preserve active autosave status');
  } finally {
    await page.close();
  }
}
