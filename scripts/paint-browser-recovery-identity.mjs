import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

export async function verifyRecoveryIdentity(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const baseKey = '0123456789abcdef0123456789abcdef';
  const copyKey = 'fedcba9876543210fedcba9876543210';
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.evaluate(
      async ({ baseKey, copyKey }) => {
        const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
          await import('/paint/modules/recovery-store.js');
        const { createRecoveryWriter } = await import('/paint/modules/recovery-raster-storage.js');
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 24;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#abcdef';
        ctx.fillRect(0, 0, 32, 24);
        const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        const base = {
          name: 'Base',
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          layerKey: baseKey,
          pixelId: 1,
          png,
        };
        const copy = { ...base, layerKey: copyKey, name: 'Copy' };
        const baseline = { format: 'workbench-paint', version: 1, width: 32, height: 24, active: 0, layers: [base] };
        const project = { ...baseline, active: 1, layers: [base, copy] };
        const db = await openRecoveryDatabase();
        try {
          const save = createRecoveryWriter((record) =>
            runRecoveryTransaction(db, 'readwrite', (store) => writeRecoveryProject(store, record)),
          );
          await save({
            id: 'identity-history',
            name: 'Identity history',
            updated: Date.now(),
            project,
            baseline,
            undo: [baseline],
            redo: [],
          });
        } finally {
          db.close();
        }
      },
      { baseKey, copyKey },
    );
    await page.locator('#recentFiles').click();
    await page.getByRole('button', { name: 'Open Identity history' }).click();
    await page.waitForFunction(
      () => document.getElementById('status').textContent === 'Recent project opened with its edit history.',
    );
    const savedKeys = async () => {
      const downloading = page.waitForEvent('download');
      await page.locator('#projectSave').click();
      const data = JSON.parse((await readFile(await (await downloading).path())).toString());
      return { keys: data.layers.map((layer) => layer.layerKey), active: data.active };
    };
    const draftIdentity = () => page.evaluate(() => sessionStorage.getItem('paint-recent-project'));
    const reloadCheckpoint = async () => {
      await page.waitForFunction(() =>
        document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally: Identity history.'),
      );
      await page.reload();
      await page.waitForFunction(
        () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
      );
      assert.equal(await draftIdentity(), 'identity-history');
    };
    assert.equal(await draftIdentity(), 'identity-history');
    assert.deepEqual(await savedKeys(), { keys: [baseKey, copyKey], active: 1 });
    await page.locator('#undo').click();
    assert.deepEqual(await savedKeys(), { keys: [baseKey], active: 0 });
    await reloadCheckpoint();
    assert.deepEqual(await savedKeys(), { keys: [baseKey], active: 0 });
    assert.equal(await page.locator('#redo').isEnabled(), true);
    await page.locator('#redo').click();
    assert.deepEqual(await savedKeys(), { keys: [baseKey, copyKey], active: 1 });
    await reloadCheckpoint();
    assert.deepEqual(await savedKeys(), { keys: [baseKey, copyKey], active: 1 });
    await page.locator('#undo').click();
    assert.deepEqual(await savedKeys(), { keys: [baseKey], active: 0 });
    console.log('Persistent project and layer identities survive recovered undo/redo and durable reload');
  } finally {
    await page.close();
  }
}
