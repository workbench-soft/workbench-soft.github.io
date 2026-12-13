import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

const paused = 'Autosave paused. Existing recent projects are retained.';
const saved = (page) =>
  page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));

async function abortWriteAfterPause(page) {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, ...args) {
      const request = put.call(this, value, ...args);
      const tx = this.transaction;
      if (tx.db.name === 'workbench-paint-recovery' && this.name === 'drafts' && value.project) {
        IDBObjectStore.prototype.put = put;
        tx.addEventListener('abort', () => (window.paintPausedWriteAborted = true), { once: true });
        request.addEventListener(
          'success',
          () => {
            document.querySelector('#recoveryEnabled').click();
            tx.abort();
          },
          { once: true },
        );
      }
      return request;
    };
  });
}

export async function verifyPausedAutosaveFailure(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await openAdmissionFile(page, await projectAdmissionFixture(page), 'pause-during-save.paint.json');
    await saved(page);
    const original = await readAdmissionPixels(page);
    const durable = await durableRecord(page);
    assert.ok(durable[0] && durable[1]);
    const recent = page.locator('#recentFiles');
    const dialog = page.locator('#recoveryPanel');
    const checkbox = dialog.getByRole('checkbox', { name: 'Automatically save projects locally' });
    await recent.click();
    await checkbox.uncheck();
    await dialog.locator('#recentClose').click();
    const { before, later } = await prepareCancellationHistory(page);
    assert.notDeepEqual(before, original);
    await recent.click();
    await abortWriteAfterPause(page);
    await checkbox.check();
    await page.waitForFunction(() => window.paintPausedWriteAborted === true);
    assert.deepEqual(await durableRecord(page), durable);
    assert.equal(await checkbox.isChecked(), false);
    assert.equal(await page.locator('#recoveryStatus').textContent(), paused);
    await dialog.locator('#recentClose').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    await recent.click();
    await checkbox.check();
    await dialog.locator('#recentClose').click();
    await saved(page);
    const [updated, metadata] = await durableRecord(page);
    assert.equal(updated.id, durable[0].id);
    assert.deepEqual(metadata, durable[1]);
    assert.equal(updated.undo.length, 1);
    assert.equal(updated.redo.length, 1);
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
    console.log(
      'Paint paused autosave abort retains exact durable checkpoint and resumes without stale failure feedback',
    );
  } finally {
    await page.close();
  }
}
