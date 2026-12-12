import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';
import { holdRecoveryStartup } from './paint-browser-startup-recovery.mjs';

async function blockNextRecoveryStartup(page) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('paint-test-startup-blocked')) return;
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name, ...args) {
      if (name !== 'workbench-paint-recovery') return open.call(this, name, ...args);
      IDBFactory.prototype.open = open;
      sessionStorage.setItem('paint-test-startup-blocked', '1');
      throw new DOMException('Injected browser storage denial', 'SecurityError');
    };
  });
}

async function assertRestored(page, original, durable) {
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
  assert.deepEqual(await readAdmissionPixels(page), original);
  assert.deepEqual(await durableRecord(page), durable);
}

export async function verifyRecentStorageUnavailable(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const fixture = await projectAdmissionFixture(page);
    await openAdmissionFile(page, fixture, 'retained-startup.paint.json');
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    const original = await readAdmissionPixels(page);
    const durable = await durableRecord(page);
    assert.ok(durable[0] && durable[1]);
    await holdRecoveryStartup(page);
    await page.evaluate(() => sessionStorage.removeItem('paint-recent-project'));
    await page.reload();
    await page.waitForFunction(() => typeof window.releaseStartupRecovery === 'function');
    const recent = page.locator('#recentFiles');
    const dialog = page.locator('#recoveryPanel');
    await recent.click();
    await dialog.getByText('Loading recent projects…', { exact: true }).waitFor();
    await page.evaluate(() => window.releaseStartupRecovery());
    await dialog.getByRole('button', { name: 'Open retained-startup.paint.json' }).click();
    await dialog.waitFor({ state: 'hidden' });
    await assertRestored(page, original, durable);

    await blockNextRecoveryStartup(page);
    await page.reload();
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Local autosave failed.'),
    );
    await recent.click();
    await dialog.getByText('Could not load Recent. Reopen to retry.', { exact: true }).waitFor();
    assert.equal(await dialog.getByText('No other recent projects. Open or create a file.').count(), 0);
    await dialog.locator('#recentClose').click();
    await openAdmissionFile(page, fixture, 'manual-fallback.paint.json');
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    const { before } = await prepareCancellationHistory(page);
    assert.notDeepEqual(before, original);
    const manual = await saveAdmissionProject(page);
    assert.deepEqual(await durableRecord(page), durable);
    await recent.click();
    await dialog.getByText('Could not load Recent. Reopen to retry.', { exact: true }).waitFor();
    await dialog.locator('#recentClose').click();
    page.once('dialog', (prompt) => prompt.accept());
    await page.reload();
    await assertRestored(page, original, durable);
    const copy = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    try {
      await copy.goto(url);
      await copy.locator('#layerList .layer-row').first().waitFor();
      await openAdmissionFile(copy, manual, 'reopened-manual.paint.json');
      await copy.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
      assert.deepEqual(await readAdmissionPixels(copy), before);
    } finally {
      await copy.close();
    }
    assert.deepEqual(errors, []);
    console.log(
      'Paint Recent distinguishes pending and denied storage from empty projects and retains portable artwork',
    );
  } finally {
    await page.close();
  }
}
