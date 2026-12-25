import assert from 'node:assert/strict';
import { storedPng } from './paint-browser-engine-steps.mjs';
import { pixel } from './paint-browser-move.mjs';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import { openAdmissionFile, readAdmissionPixels } from './paint-browser-project-admission-state.mjs';

async function seedRecentProject(page) {
  await page.evaluate(async (read) => {
    const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
      await import('/paint/modules/recovery-store.js');
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 24;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 32, 24);
    const png = await (await fetch(canvas.toDataURL()))[read]();
    const layer = { name: 'Red', visible: true, locked: false, opacity: 1, blend: 'source-over', png };
    const project = { format: 'workbench-paint', version: 1, width: 32, height: 24, active: 0, layers: [layer] };
    const db = await openRecoveryDatabase();
    try {
      await runRecoveryTransaction(db, 'readwrite', (store) =>
        writeRecoveryProject(store, { id: 'busy-target', name: 'Busy target', updated: Date.now(), project }),
      );
    } finally {
      db.close();
    }
  }, storedPng);
}

async function pauseNextHeaderRead(page) {
  await page.evaluate(() => {
    const read = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = async function () {
      if (this.size === 33) {
        Blob.prototype.arrayBuffer = read;
        await new Promise((_resolve, reject) => {
          window.failRecentHeader = () => reject(new Error('Synthetic PNG read failure.'));
        });
      }
      return read.call(this);
    };
  });
}

export async function verifyRecentBusySettings(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await openAdmissionFile(page, await projectAdmissionFixture(page));
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    const original = await readAdmissionPixels(page);
    await seedRecentProject(page);
    await page.locator('#recentFiles').click();
    const dialog = page.locator('#recoveryPanel');
    const target = dialog.getByRole('button', { name: 'Open Busy target' });
    await target.waitFor();
    const autosave = dialog.locator('#recoveryEnabled[data-paint-react]');
    const revert = dialog.locator('#resetOriginal[data-paint-react]');
    assert.equal(await autosave.isChecked(), true);
    assert.equal(await revert.isEnabled(), true);
    await pauseNextHeaderRead(page);
    await target.click();
    await page.waitForFunction(() => typeof window.failRecentHeader === 'function');
    assert.equal(await autosave.isDisabled(), true, 'pending project open locks the autosave preference');
    assert.equal(await revert.isDisabled(), true, 'pending project open locks Revert to original');
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(), true, 'pending project open cannot dismiss the dialog');
    await page.evaluate(() => window.failRecentHeader());
    await page.waitForFunction(
      () => document.querySelector('#recentMessage').textContent === 'Synthetic PNG read failure.',
    );
    assert.deepEqual(await readAdmissionPixels(page), original);
    assert.equal(await autosave.isChecked(), true);
    assert.equal(await autosave.isEnabled(), true);
    assert.equal(await revert.isEnabled(), true);
    await target.click();
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.querySelector('#image').width === 32);
    assert.deepEqual(await pixel(page, 10, 10), [255, 0, 0, 255]);
    await page.locator('#recentFiles').click();
    await autosave.waitFor();
    assert.equal(await autosave.isEnabled(), true);
    assert.equal(await revert.isEnabled(), true);
    assert.deepEqual(errors, []);
    console.log('React Recent recovery settings lock during pending project open and recover after failure');
  } finally {
    await page.close();
  }
}
