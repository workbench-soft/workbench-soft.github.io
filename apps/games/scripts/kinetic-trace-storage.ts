import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { traceDownload } from './kinetic-trace-files.ts';
import { openTrace, closeTrace, traceReady, traceShot } from './kinetic-trace-support.ts';

export async function traceStorage(page: Page, raw: string) {
  await page.locator('#replay-name').fill('Native saved replay');
  await page.locator('#replay-save:enabled').click();
  await page.getByRole('button', { name: 'Preview Native saved replay', exact: true }).waitFor();
  assert.match((await page.locator('#replay-storage-status').textContent()) ?? '', /Replay saved on this device/);
  await closeTrace(page, '#replay-capture');
  await page.reload();
  await connected(page);
  await openTrace(page);
  await page.getByRole('button', { name: 'Preview Native saved replay', exact: true }).click();
  await traceReady(page);
  const saved = await traceDownload(
    page,
    () => page.getByRole('button', { name: 'Export Native saved replay', exact: true }).click(),
    'w07-trace-saved',
  );
  assert.deepEqual(saved.document.blueprint.design, JSON.parse(raw).blueprint.design);
  assert.deepEqual(
    saved.document.checkpoint,
    JSON.parse(raw).checkpoint,
    'Device save/reload preserves the actual capture',
  );
  const restore = await page.evaluateHandle(() => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      if (this.name === 'replays' && this.transaction.db.name === 'kinetic-replays-v1')
        throw new DOMException('Injected replay storage quota failure', 'QuotaExceededError');
      return add.apply(this, args);
    };
    return () => {
      IDBObjectStore.prototype.add = add;
    };
  });
  try {
    await page.locator('#replay-name').fill('Quota failure replay');
    await page.locator('#replay-save').click();
    await page.waitForFunction(() =>
      document.getElementById('replay-storage-status')?.textContent?.includes('quota failure'),
    );
    assert.equal(await page.locator('.replay-library li').count(), 1, 'A failed write adds no partial entry');
    assert.equal(
      await page.locator('#replay-export').isEnabled(),
      true,
      'Export remains available after storage failure',
    );
    await traceDownload(page, () => page.locator('#replay-export').click(), 'w07-trace-storage-failure');
    await traceShot(page, 'storage-failure');
  } finally {
    await restore.evaluate((reset) => reset());
    await restore.dispose();
  }
  await page.getByRole('button', { name: 'Refresh saved replays', exact: true }).click();
  await page.waitForFunction(
    () => document.getElementById('replay-storage-status')?.textContent === 'Saved replays refreshed.',
  );
  assert.equal(await page.locator('.replay-library li').count(), 1, 'The persisted record survives a failed addition');
  page.once('dialog', (dialog) => void dialog.dismiss());
  await page.getByRole('button', { name: 'Remove Native saved replay', exact: true }).click();
  assert.equal(
    await page.locator('.replay-library li').count(),
    1,
    'Native removal cancellation preserves the saved file',
  );
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Remove Native saved replay', exact: true }).click();
  await page.locator('#replay-empty').waitFor();
  assert.match((await page.locator('#replay-storage-status').textContent()) ?? '', /Saved replay removed/);
}
