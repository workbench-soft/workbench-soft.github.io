import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';
import { runIdle, runShot } from './kinetic-run-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { readCampaignProfile } from './kinetic-first-campaign-profile.ts';

export async function verifyLocalCampaignRun(page: Page, moved: Awaited<ReturnType<typeof localRunDraft>>) {
  for (const [id, phase] of [
    ['play', 'RUNNING'],
    ['pause', 'PAUSED'],
    ['play', 'RUNNING'],
    ['reset', 'EDIT'],
  ] as const) {
    await runIdle(page);
    console.log(`KUX10 local transport: ${id} -> ${phase}`);
    try {
      await page.locator('#' + id).tap();
      await waitForPhase(page, phase);
    } catch (error) {
      const state = await page
        .evaluate(() => ({
          mode: document.getElementById('mode')?.textContent,
          reason: document.getElementById('mode')?.getAttribute('title'),
          saveStatus: document.getElementById('save-status')?.getAttribute('data-status'),
          notice: document.getElementById('notice-panel')?.textContent,
          visibility: document.visibilityState,
          busy: document.querySelector('.transport-main')?.getAttribute('aria-busy'),
        }))
        .catch(() => undefined);
      console.error('KUX10 local transport failure', { action: id, expected: phase, state });
      await runShot(page, 'kux10-local-transport-failure-' + id).catch(() => undefined);
      throw error;
    }
    await localSaved(page);
    assert.deepEqual(await localRunDraft(page), moved, 'Simulation control preserves the saved design');
  }
  await runIdle(page);
  const editingDocument = await readCampaignProfile(page);
  const reloadStarted = performance.now();
  await page.reload();
  await localReady(page);
  await localSaved(page);
  await paint(page);
  assert.deepEqual(await localRunDraft(page), moved, 'Reload preserves the moved local part');
  const reloadToReadyObservedMs = performance.now() - reloadStarted;
  const reopenedDocument = await readCampaignProfile(page);
  await runShot(page, 'kux08-first-campaign-local');
  return { reloadToReadyObservedMs, editingDocument, reopenedDocument };
}
