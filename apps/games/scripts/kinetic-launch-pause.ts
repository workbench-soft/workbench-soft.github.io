import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { localSaved } from './kinetic-local-project-support.ts';
import { localRunDraft, localRunRecord } from './kinetic-run-storage-support.ts';
import { runIdle } from './kinetic-run-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';

/** Simulate a WebView pause before the Play transaction can finish. */
export async function verifyLaunchPause(page: Page) {
  await runIdle(page);
  const draft = await localRunDraft(page);
  const before = await localRunRecord(page);
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>('#play')!.click();
    document.dispatchEvent(new Event('pause'));
    document.dispatchEvent(new Event('pause'));
    document.dispatchEvent(new Event('resume'));
  });
  await waitForPhase(page, 'PAUSED');
  await localSaved(page);
  const paused = await localRunRecord(page);
  assert.equal(paused.controlRev, before.controlRev + 2, 'Play and one pause both committed');
  assert.equal(paused.checkpoint?.phase, 'paused');
  await runIdle(page);
  await page.locator('#reset').tap();
  await waitForPhase(page, 'EDIT');
  await localSaved(page);
  assert.deepEqual(await localRunDraft(page), draft);
}
