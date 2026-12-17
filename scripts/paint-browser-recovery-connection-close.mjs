import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

async function closeAfterNextRecoveryCommit(page) {
  await page.evaluate(() => {
    const transaction = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function (stores, mode, ...args) {
      const tx = transaction.call(this, stores, mode, ...args);
      if (this.name === 'workbench-paint-recovery' && mode === 'readwrite') {
        IDBDatabase.prototype.transaction = transaction;
        // Register before idb attaches its transaction completion listener.
        tx.addEventListener(
          'complete',
          () => {
            this.close();
            this.dispatchEvent(new Event('close'));
            window.paintRecoveryClosedAfterCommit = true;
          },
          { once: true },
        );
      }
      return tx;
    };
  });
}

const saved = (page) =>
  page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));

export async function verifyRecoveryConnectionClose(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await openAdmissionFile(page, await projectAdmissionFixture(page), 'connection-close.paint.json');
    await saved(page);
    const original = await readAdmissionPixels(page);
    const recent = page.locator('#recentFiles');
    const dialog = page.locator('#recoveryPanel');
    const checkbox = dialog.getByRole('checkbox', { name: 'Automatically save projects locally' });
    await recent.click();
    await checkbox.uncheck();
    await dialog.locator('#recentClose').click();
    const { before, later } = await prepareCancellationHistory(page);
    await recent.click();
    await closeAfterNextRecoveryCommit(page);
    await checkbox.check();
    await page.waitForFunction(() => window.paintRecoveryClosedAfterCommit === true);
    const [committed, metadata] = await durableRecord(page);
    assert.equal(committed.undo.length, 1);
    assert.equal(committed.redo.length, 1);
    assert.match(await page.locator('#recoveryStatus').textContent(), /^Local autosave failed/);
    assert.equal(
      await page.evaluate(() => {
        const event = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(event);
        return event.defaultPrevented;
      }),
      true,
      'connection loss retains unload protection',
    );
    await dialog.locator('#recentClose').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    await recent.click();
    await saved(page);
    await dialog.locator('#recentClose').click();
    const [restored, restoredMetadata] = await durableRecord(page);
    assert.deepEqual({ ...restored, updated: committed.updated }, committed);
    assert.deepEqual(restoredMetadata, metadata);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), original);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), later);
    assert.deepEqual(errors, []);
    console.log('Paint connection loss at native commit preserves unload protection and reconnects exact history');
  } finally {
    await page.close();
  }
}
