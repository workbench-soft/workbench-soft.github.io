import assert from 'node:assert/strict';
import { openAdmissionFile, readAdmissionPixels } from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

export async function blockNextRecoveryStartup(page) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('paint-test-startup-blocked')) return;
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name, ...args) {
      if (name !== 'workbench-paint-recovery') return open.call(this, name, ...args);
      window.releaseRecoveryDenial = () => (IDBFactory.prototype.open = open);
      sessionStorage.setItem('paint-test-startup-blocked', '1');
      throw new DOMException('Injected browser storage denial', 'SecurityError');
    };
  });
}

export async function assertRestored(page, original, durable) {
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
  assert.deepEqual(await readAdmissionPixels(page), original);
  assert.deepEqual(await durableRecord(page), durable);
}

export async function verifyManualCopy(browser, url, manual, before) {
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
}
