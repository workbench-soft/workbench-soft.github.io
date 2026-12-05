import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { replayProfileDocument } from './kinetic-replay-profile-fixture.ts';
import { traceReady } from './kinetic-trace-support.ts';

export async function tracePreparation(page: Page, capturePath: string) {
  const raw = JSON.stringify(await replayProfileDocument(240, 7200));
  await page
    .locator('#replay-import')
    .setInputFiles({ name: 'maximum-run.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
  await page.waitForFunction(
    () => document.getElementById('replay-status')?.textContent === 'Rebuilding fixed physics ticks…',
  );
  await page.locator('#replay-cancel').press('Enter');
  await page.waitForFunction(() =>
    document.getElementById('replay-status')?.textContent?.includes('preparation cancelled'),
  );
  await page.waitForTimeout(350);
  assert.equal(
    await page.locator('#replay-play').count(),
    0,
    'Cancelling the real replay Worker leaves no stale preview',
  );
  await page.locator('#replay-import').setInputFiles(capturePath);
  await traceReady(page);
}
