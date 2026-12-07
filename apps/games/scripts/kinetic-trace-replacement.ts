import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { traceReady } from './kinetic-trace-support.ts';

export async function traceReplacement(page: Page, capturePath: string) {
  assert.equal(await page.locator('#replay-part option').count(), 240);
  await page.locator('#replay-part').selectOption('239');
  await page.locator('#replay-timeline').press('End');
  await page.locator('#replay-import').setInputFiles(capturePath);
  await traceReady(page);
  assert.equal(await page.locator('#replay-part option').count(), 5);
  assert.equal(
    await page.locator('#replay-part').inputValue(),
    '0',
    'A replacement document resets the preview selection',
  );
  assert.equal(
    await page.locator('#replay-timeline').inputValue(),
    '0',
    'A replacement document starts at its own initial tick',
  );
  assert.ok((await page.locator('#replay-part-state').textContent())?.includes('Manual switch'));
}
