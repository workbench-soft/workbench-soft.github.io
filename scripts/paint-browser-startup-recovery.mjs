import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

export async function holdRecoveryStartup(page) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('paint-test-startup-hold')) return;
    sessionStorage.setItem('paint-test-startup-hold', '1');
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name, ...args) {
      const request = open.call(this, name, ...args);
      if (name !== 'workbench-paint-recovery') return request;
      IDBFactory.prototype.open = open;
      const add = request.addEventListener;
      request.addEventListener = function (type, listener, options) {
        if (type !== 'success') return add.call(this, type, listener, options);
        delete request.addEventListener;
        return add.call(
          this,
          type,
          (event) => {
            window.releaseStartupRecovery = () => listener.call(request, event);
          },
          { once: true },
        );
      };
      return request;
    };
  });
}

async function failInitialRecent(page) {
  await page.evaluate(() => {
    const open = IDBIndex.prototype.openKeyCursor;
    IDBIndex.prototype.openKeyCursor = function (...args) {
      const request = open.apply(this, args);
      const tx = this.objectStore.transaction;
      if (tx.db.name === 'workbench-paint-recovery' && this.objectStore.name === 'drafts' && this.name === 'updated') {
        IDBIndex.prototype.openKeyCursor = open;
        tx.addEventListener('abort', () => (window.startupRecentAborted = true), { once: true });
        request.addEventListener('success', () => tx.abort(), { once: true });
      }
      return request;
    };
    window.releaseStartupRecovery();
  });
}

export async function verifyStartupRecoveryFailure(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await holdRecoveryStartup(page);
    await page.goto(url);
    await page.waitForFunction(() => typeof window.releaseStartupRecovery === 'function');
    await page.locator('#layerList .layer-row').first().waitFor();
    const fixture = await projectAdmissionFixture(page);
    await openAdmissionFile(page, fixture, 'startup-artwork.paint.json');
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    const original = await readAdmissionPixels(page);
    const { before, later } = await prepareCancellationHistory(page);
    assert.notDeepEqual(before, original);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('paint-recent-project')), null);
    await failInitialRecent(page);
    await page.waitForFunction(() => window.startupRecentAborted === true);
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    const [draft, metadata] = await durableRecord(page);
    assert.equal(draft.id, metadata.id.slice('recent-meta:'.length));
    assert.equal(metadata.name, 'startup-artwork.paint.json');
    assert.equal(draft.undo.length, 1);
    assert.equal(draft.redo.length, 1);
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.equal(await page.evaluate(() => sessionStorage.getItem('paint-recent-project')), draft.id);
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), original);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), later);
    assert.deepEqual(errors, []);
    console.log('Paint startup Recent abort saves edits made before recovery readiness with exact history');
  } finally {
    await page.close();
  }
}
