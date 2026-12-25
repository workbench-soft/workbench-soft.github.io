import assert from 'node:assert/strict';
import { storedPng } from './paint-browser-engine-steps.mjs';
import { drag, pixel } from './paint-browser-move.mjs';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import { readAdmissionPixels } from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

const saved = (page) =>
  page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));

async function seedLegacyDraft(page, project) {
  await page.evaluate(
    async ([project, read]) => {
      for (const layer of project.layers) {
        layer.png = await (await fetch(layer.png))[read]();
        if (layer.originalRaster) layer.originalRaster.png = await (await fetch(layer.originalRaster.png))[read]();
      }
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('workbench-paint-recovery', 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction('drafts', 'readwrite');
          tx.oncomplete = resolve;
          tx.onabort = tx.onerror = () => reject(tx.error);
          // Native v1 record: no separate Recent metadata, baseline or history.
          tx.objectStore('drafts').put({ id: 'legacy-native-v1', updated: 1, project });
        });
      } finally {
        db.close();
      }
    },
    [project, storedPng],
  );
}

export async function verifyLegacyRecovery(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await seedLegacyDraft(page, await projectAdmissionFixture(page));
    await page.locator('#recentFiles').click();
    const dialog = page.locator('#recoveryPanel');
    await dialog
      .getByRole('button', { name: /^Open / })
      .and(dialog.locator('[data-project="legacy-native-v1"]'))
      .click();
    await page.waitForFunction(
      () =>
        document.querySelector('#image').width === 40 &&
        sessionStorage.getItem('paint-recent-project') === 'legacy-native-v1',
    );
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(await pixel(page, 2, 2), [246, 238, 220, 255]);
    assert.deepEqual(await pixel(page, 8, 8), [38, 59, 105, 255]);
    const original = await readAdmissionPixels(page);
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#size').fill('4');
    await page.locator('#brushFeather').fill('0');
    await page.locator('#color').fill('#ff0000');
    await drag(page, { x: 5, y: 16 }, { x: 32, y: 16 });
    const edited = await readAdmissionPixels(page);
    assert.notDeepEqual(edited, original);
    await saved(page);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), original);
    await saved(page);
    const [draft, metadata] = await durableRecord(page);
    assert.equal(draft.id, 'legacy-native-v1');
    assert.equal(metadata.id, 'recent-meta:legacy-native-v1');
    assert.equal(draft.redo.length, 1);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.equal(await page.evaluate(() => sessionStorage.getItem('paint-recent-project')), 'legacy-native-v1');
    assert.deepEqual(await readAdmissionPixels(page), original);
    assert.equal(await page.locator('#redo').isEnabled(), true);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), edited);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), original);
    assert.deepEqual(errors, []);
    console.log('Native legacy recovery migrates on edit and preserves exact pixels and history across reload');
  } finally {
    await page.close();
  }
}
