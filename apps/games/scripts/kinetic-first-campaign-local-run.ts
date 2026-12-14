import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';
import { runIdle, runShot } from './kinetic-run-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';

export async function verifyLocalCampaignRun(page: Page, moved: Awaited<ReturnType<typeof localRunDraft>>) {
  for (const [id, phase] of [
    ['play', 'RUNNING'],
    ['pause', 'PAUSED'],
    ['play', 'RUNNING'],
    ['reset', 'EDIT'],
  ] as const) {
    await runIdle(page);
    await page.locator('#' + id).tap();
    await waitForPhase(page, phase);
    await localSaved(page);
    assert.deepEqual(await localRunDraft(page), moved, 'Simulation control preserves the saved design');
  }
  await runIdle(page);
  await page.reload();
  await localReady(page);
  await localSaved(page);
  assert.deepEqual(await localRunDraft(page), moved, 'Reload preserves the moved local part');
  await runShot(page, 'kux08-first-campaign-local');
}
