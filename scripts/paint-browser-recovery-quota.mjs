import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

async function rejectRecoveryQuota(page) {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    window.paintQuotaRejections = 0;
    IDBObjectStore.prototype.put = function (value, ...args) {
      const tx = this.transaction;
      if (tx.db.name === 'workbench-paint-recovery' && this.name === 'drafts' && value.project) {
        window.paintQuotaRejections++;
        throw new DOMException('Injected storage quota failure', 'QuotaExceededError');
      }
      return put.call(this, value, ...args);
    };
  });
}

const opened = (page) =>
  page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');

async function verifyPortableFallback(browser, url, fallback, pixels) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await openAdmissionFile(page, fallback, 'quota-manual-copy.paint.json');
    await opened(page);
    assert.deepEqual(await readAdmissionPixels(page), pixels);
    assert.deepEqual(await saveAdmissionProject(page), fallback);
  } finally {
    await page.close();
  }
}

export async function verifyRecoveryQuota(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const project = await projectAdmissionFixture(page);
    const text = { value: 'Caption', font: 'Arial', color: '#123456', x: 2, y: 8, sx: 1, sy: 1, size: 10 };
    const caption = { ...project.layers[1], name: 'Caption', layerKey: '3'.repeat(32), visible: false, text };
    project.layers.push(caption);
    await openAdmissionFile(page, project, 'quota-test.paint.json');
    await opened(page);
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    const durable = await durableRecord(page);
    assert.ok(durable[0] && durable[1]);
    await rejectRecoveryQuota(page);
    const { before, later } = await prepareCancellationHistory(page);
    await page.waitForFunction(
      () =>
        document.querySelector('#recoveryStatus').textContent ===
        'Local autosave failed. Save a project file to keep your work.',
    );
    assert.ok((await page.evaluate(() => window.paintQuotaRejections)) > 0);
    assert.match(await page.title(), /^\* /);
    assert.deepEqual(await durableRecord(page), durable);
    const confirming = page.waitForEvent('dialog');
    await openAdmissionFile(page, project, 'replacement.paint.json');
    const confirmation = await confirming;
    assert.match(confirmation.message(), /Local autosave failed.*Open project/);
    await confirmation.dismiss();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Project opening cancelled. Your artwork is unchanged.',
    );
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), later);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    const fallback = await saveAdmissionProject(page);
    assert.deepEqual(fallback.layers[0].originalRaster, project.layers[0].originalRaster);
    assert.deepEqual(fallback.layers[2].text, text);
    assert.equal(fallback.layers[2].visible, false);
    assert.deepEqual(await durableRecord(page), durable);
    await verifyPortableFallback(browser, url, fallback, before);
    assert.deepEqual(errors, []);
    console.log('Paint quota failure preserves durable records, cancelled discard and reopened manual copy');
  } finally {
    await page.close();
  }
}
