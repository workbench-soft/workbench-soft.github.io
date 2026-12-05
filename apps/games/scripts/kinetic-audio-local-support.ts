import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openLocalProjects } from './kinetic-local-project-support.ts';
import { localReady, locallySaved } from './kinetic-offline-project-support.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';
import { audioSnapshot, audioVoices } from './kinetic-audio-support.ts';

export async function copyAudioProject(page: Page) {
  const panel = await openLocalProjects(page);
  await panel.getByLabel('Project name', { exact: true }).fill('Audio practice ' + page.viewportSize()!.width);
  await panel.getByRole('button', { name: 'Copy current design locally', exact: true }).click();
  await page.waitForURL((url) => url.searchParams.has('draft') && !url.searchParams.has('room'));
  await localReady(page);
  await locallySaved(page);
  assert.equal((await audioSnapshot(page)).contexts, 0, 'Local navigation waits for a fresh sound gesture');
  await page.locator('[data-offline-ready="true"]').waitFor({ state: 'attached', timeout: 45000 });
  assert.equal(await page.locator('#count').textContent(), '4 / 240');
}

export async function runAudioProject(page: Page) {
  await page.bringToFront();
  assert.equal(await page.evaluate(() => document.visibilityState), 'visible', 'Local Run starts in a foreground page');
  await closePanels(page);
  await page.locator('#play').click();
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await audioVoices(page, 4);
}

export async function pauseAudioProject(page: Page) {
  await closePanels(page);
  await page.locator('#pause').click();
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await locallySaved(page);
  await audioVoices(page, 0);
  assert.equal((await audioSnapshot(page)).connected, 0, 'Local pause disconnects its device sources');
}
