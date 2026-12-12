import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

async function closeAfterProjectRead(page, id) {
  await page.evaluate((key) => {
    const get = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function (value) {
      const request = get.call(this, value);
      const tx = this.transaction;
      if (tx.db.name === 'workbench-paint-recovery' && this.name === 'drafts' && value === key) {
        IDBObjectStore.prototype.get = get;
        tx.addEventListener(
          'complete',
          () => {
            tx.db.close();
            tx.db.dispatchEvent(new Event('close'));
            window.paintRecoveryClosedAfterRead = true;
          },
          { once: true },
        );
      }
      return request;
    };
  }, id);
}

const saved = (page, name) =>
  page.waitForFunction(
    (project) => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally: ' + project + '.'),
    name,
  );

export async function verifyRecoveryReadClose(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const fixture = await projectAdmissionFixture(page);
    await openAdmissionFile(page, fixture, 'read-close.paint.json');
    await saved(page, 'read-close.paint.json');
    const original = await readAdmissionPixels(page);
    const { before, later } = await prepareCancellationHistory(page);
    await saved(page, 'read-close.paint.json');
    const previous = await durableRecord(page);
    assert.equal(previous[0].undo.length, 1);
    assert.equal(previous[0].redo.length, 1);
    await openAdmissionFile(page, fixture, 'other-artwork.paint.json');
    await saved(page, 'other-artwork.paint.json');
    const other = await durableRecord(page);
    assert.notEqual(previous[0].id, other[0].id);
    const recent = page.locator('#recentFiles');
    const dialog = page.locator('#recoveryPanel');
    await recent.click();
    await closeAfterProjectRead(page, previous[0].id);
    await dialog.getByRole('button', { name: 'Open read-close.paint.json' }).click();
    await page.waitForFunction(() => window.paintRecoveryClosedAfterRead === true);
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(await readAdmissionPixels(page), before);
    assert.match(await page.locator('#recoveryStatus').textContent(), /^Local autosave failed/);
    assert.equal(
      await page.evaluate(() => {
        const event = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(event);
        return event.defaultPrevented;
      }),
      true,
      'restored artwork with an invalidated connection retains unload protection',
    );
    assert.deepEqual(await durableRecord(page), other);
    await recent.click();
    await saved(page, 'read-close.paint.json');
    await dialog.locator('#recentClose').click();
    const [restored, metadata] = await durableRecord(page);
    assert.deepEqual({ ...restored, updated: previous[0].updated }, previous[0]);
    assert.deepEqual(metadata, previous[1]);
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
    console.log('Paint recovery read connection loss adopts exact artwork without falsely marking it durable');
  } finally {
    await page.close();
  }
}
