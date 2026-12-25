import assert from 'node:assert/strict';
import { storedPng } from './paint-browser-engine-steps.mjs';
import { pixel } from './paint-browser-move.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

async function seedProjects(page) {
  await page.evaluate(async (read) => {
    const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
      await import('/paint/modules/recovery-store.js');
    const snapshot = async (color) => {
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 30;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 40, 30);
      const png = await (await fetch(canvas.toDataURL()))[read]();
      const layer = { name: 'Ink', visible: true, locked: false, opacity: 1, blend: 'source-over', png };
      return { format: 'workbench-paint', version: 1, width: 40, height: 30, active: 0, layers: [layer] };
    };
    const baseline = await snapshot('#ffffff');
    const project = await snapshot('#ff0000');
    const next = await snapshot('#0000ff');
    const history = { project, baseline, undo: [baseline], redo: [next] };
    const db = await openRecoveryDatabase();
    try {
      await runRecoveryTransaction(db, 'readwrite', (store) =>
        Promise.all([
          writeRecoveryProject(store, { ...history, id: 'refresh-target', name: 'Refresh target', updated: 2 }),
          writeRecoveryProject(store, { id: 'refresh-other', name: 'Other artwork', updated: 1, project: baseline }),
        ]),
      );
    } finally {
      db.close();
    }
  }, storedPng);
}

export async function abortNextRecentRefresh(page) {
  await page.evaluate(() => {
    window.paintRecentRefreshAborted = false;
    const open = IDBIndex.prototype.openKeyCursor;
    IDBIndex.prototype.openKeyCursor = function (...args) {
      const request = open.apply(this, args);
      const tx = this.objectStore.transaction;
      if (tx.db.name === 'workbench-paint-recovery' && this.objectStore.name === 'drafts' && this.name === 'updated') {
        IDBIndex.prototype.openKeyCursor = open;
        tx.addEventListener('abort', () => (window.paintRecentRefreshAborted = true), { once: true });
        request.addEventListener('success', () => tx.abort(), { once: true });
      }
      return request;
    };
  });
}

export async function verifyRecentRefreshFailure(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await seedProjects(page);
    await page.locator('#recentFiles').click();
    const dialog = page.locator('#recoveryPanel');
    const target = dialog.getByRole('button', { name: 'Open Refresh target' });
    await target.waitFor();
    await abortNextRecentRefresh(page);
    await target.click();
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(
      () =>
        document.querySelector('#recoveryStatus').textContent ===
        'Project opened, but Recent could not refresh. Open Recent to retry.',
    );
    assert.equal(await page.locator('#status').textContent(), 'Recent project opened with its edit history.');
    assert.deepEqual(await pixel(page, 10, 10), [255, 0, 0, 255]);
    const [draft, metadata] = await durableRecord(page);
    assert.equal(draft.id, 'refresh-target');
    assert.equal(metadata.name, 'Refresh target');
    assert.equal(draft.undo.length, 1);
    assert.equal(draft.redo.length, 1);
    await page.locator('#recentFiles').click();
    await dialog.getByRole('button', { name: 'Open Other artwork' }).waitFor();
    await page.waitForFunction(() => document.querySelector('#recentMessage').textContent === '');
    assert.equal(await target.count(), 0);
    await dialog.getByRole('button', { name: 'Close recent files' }).click();
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 10, 10), [255, 255, 255, 255]);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 10, 10), [255, 0, 0, 255]);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 10, 10), [0, 0, 255, 255]);
    assert.deepEqual(errors, []);
    console.log('Native Recent refresh abort preserves adopted project, history and retry');
  } finally {
    await page.close();
  }
}
