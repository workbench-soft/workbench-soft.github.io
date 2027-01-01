import { verifyLaunchPause } from './kinetic-launch-pause.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { pinchCampaignView, savedCamera } from './kinetic-first-campaign-gesture.ts';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { localRunDraft, localRunRecord } from './kinetic-run-storage-support.ts';
import { runIdle, runShot } from './kinetic-run-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { verifyMissionResetLayout } from './kinetic-mission-reset-layout.ts';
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
  await verifyMissionResetLayout(page, moved);
  await verifyBackgroundResume(page, moved);
  await verifyLaunchPause(page);
  return { reloadToReadyObservedMs, editingDocument, reopenedDocument };
}

async function verifyBackgroundResume(page: Page, moved: Awaited<ReturnType<typeof localRunDraft>>) {
  await runIdle(page);
  await page.locator('#play').tap();
  await waitForPhase(page, 'RUNNING');
  await localSaved(page);
  const running = await localRunRecord(page);
  assert.ok(running.checkpoint?.runId);
  await pinchCampaignView(page);
  const camera = await savedCamera(page, running.checkpoint.runId);
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Page.setWebLifecycleState', { state: 'frozen' });
  } finally {
    await session.send('Page.setWebLifecycleState', { state: 'active' });
    await session.detach();
  }
  await waitForPhase(page, 'PAUSED');
  await localSaved(page);
  const paused = await localRunRecord(page);
  assert.equal(paused.controlRev, running.controlRev + 1, 'Backgrounding pauses exactly once');
  assert.equal(paused.checkpoint?.phase, 'paused');
  assert.equal(paused.checkpoint?.runId, running.checkpoint?.runId);
  assert.deepEqual(await localRunDraft(page), moved);
  await page.reload();
  await localReady(page);
  await waitForPhase(page, 'PAUSED');
  await runIdle(page);
  assert.deepEqual(await localRunRecord(page), paused, 'Reopen restores the paused attempt');
  await page.locator('#play').tap();
  await waitForPhase(page, 'RUNNING');
  await localSaved(page);
  assert.equal((await localRunRecord(page)).checkpoint?.runId, paused.checkpoint?.runId);
  await page.locator('#reset').tap();
  await waitForPhase(page, 'EDIT');
  await localSaved(page);
  assert.deepEqual(await localRunDraft(page), moved, 'Background, resume and reset preserve the blueprint');
  assert.deepEqual(await savedCamera(page), camera, 'Returning to Edit preserves the pinched camera');
  console.log('KUX08 local campaign freeze, paused reload, resume and reset');
}
