import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { localRunDraft, localRunRecord } from './kinetic-run-storage-support.ts';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { runIdle, runOptions } from './kinetic-run-support.ts';

export async function runLocalFault(page: Page) {
  const before = await localRunRecord(page),
    draft = await localRunDraft(page);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'runs' && this.transaction.db.name === 'kinetic-local-drafts-v1')
        throw new DOMException('Injected run quota failure', 'QuotaExceededError');
      return original.apply(this, args);
    };
  });
  await page.locator('#step').click();
  await page.locator('#save-status[data-status="local-run-error"]').waitFor({ state: 'attached' });
  assert.deepEqual(await localRunRecord(page), before, 'An actual failed IDB write preserves the prior run');
  assert.deepEqual(await localRunDraft(page), draft, 'Run storage failure cannot change the blueprint');
  assert.equal(await page.locator('#step').isDisabled(), true);
  await runOptions(page);
  assert.match(
    (await page.locator('#run-clock').textContent()) ?? '',
    new RegExp('Tick ' + before.checkpoint!.tick + '\\b'),
  );
  await page.reload();
  await localReady(page);
  await localSaved(page);
  await runIdle(page);
  assert.deepEqual(await localRunRecord(page), before);
  await page.locator('#step').click();
  await localSaved(page);
  await runIdle(page);
  const retried = await localRunRecord(page);
  assert.equal(retried.checkpoint!.tick, before.checkpoint!.tick + 1);
  assert.equal(retried.controlRev, before.controlRev + 1, 'An explicit retry records only one accepted operation');
}
