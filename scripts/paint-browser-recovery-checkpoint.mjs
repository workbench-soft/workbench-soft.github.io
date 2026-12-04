import assert from 'node:assert/strict';
import { pixel } from './paint-browser-move.mjs';

export async function verifyRecoveryCheckpoint(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const identity = () => page.evaluate(() => sessionStorage.getItem('paint-recent-project'));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.evaluate(async () => {
      const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
        await import('/paint/modules/recovery-store.js');
      const state = async (color, pixelId) => {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 24;
        const context = canvas.getContext('2d');
        context.fillStyle = color;
        context.fillRect(0, 0, 32, 24);
        const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        return {
          format: 'workbench-paint',
          version: 1,
          width: 32,
          height: 24,
          active: 0,
          layers: [
            {
              name: 'Artwork',
              visible: true,
              locked: false,
              opacity: 1,
              blend: 'source-over',
              layerKey: '0123456789abcdef0123456789abcdef',
              pixelId,
              png,
            },
          ],
        };
      };
      const [baseline, project, redo] = await Promise.all([state('#fff', 1), state('#f00', 2), state('#00f', 3)]);
      const db = await openRecoveryDatabase();
      try {
        await runRecoveryTransaction(db, 'readwrite', (store) =>
          writeRecoveryProject(store, {
            id: 'session-checkpoint',
            name: 'Checkpoint artwork',
            updated: 1,
            project,
            baseline,
            undo: [baseline],
            redo: [redo],
          }),
        );
      } finally {
        db.close();
      }
    });
    await page.locator('#recentFiles').click();
    await page.getByRole('button', { name: 'Open Checkpoint artwork' }).click();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.equal(await identity(), 'session-checkpoint', 'opening adopts the saved draft identity');
    assert.deepEqual(await pixel(page, 5, 5), [255, 0, 0, 255]);
    assert.equal(await page.locator('#undo').isEnabled(), true);
    assert.equal(await page.locator('#redo').isEnabled(), true);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 5, 5), [0, 0, 255, 255]);
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally: Checkpoint artwork.'),
    );
    assert.equal(await identity(), 'session-checkpoint', 'new changes save to the adopted draft');
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.equal(await identity(), 'session-checkpoint', 'refresh restores the same saved draft');
    assert.deepEqual(await pixel(page, 5, 5), [0, 0, 255, 255], 'redo result survives refresh');
    assert.equal(await page.locator('#redo').isDisabled(), true);
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 5, 5), [255, 0, 0, 255], 'recovered Undo restores the prior current state');
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 5, 5), [255, 255, 255, 255], 'recovered history retains the original baseline');
    assert.deepEqual(errors, []);
    console.log(
      'Recovery checkpoint adoption keeps the draft identity, redo result and baseline across durable reload',
    );
  } finally {
    await page.close();
  }
}
