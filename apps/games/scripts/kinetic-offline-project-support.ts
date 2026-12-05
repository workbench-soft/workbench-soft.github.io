import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { CURATED_PHYSICAL_MISSIONS } from '../src/shared/machine-curated-physical.ts';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { applyEdit } from '../src/shared/machine-commands.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export const localReady = (page: Page) =>
  page.waitForFunction(() => document.getElementById('status')?.textContent === 'Local project');
export const locallySaved = (page: Page) =>
  page.locator('#save-status[data-status="local-saved"]').waitFor({ state: 'attached' });

export async function localCheckpoint(page: Page) {
  return page.evaluate(async () => {
    const id = new URL(location.href).searchParams.get('draft')!;
    return new Promise<{ tick: number; elapsedMs: number; phase: string }>((resolve, reject) => {
      const request = indexedDB.open('kinetic-local-drafts-v1');
      request.addEventListener('error', () => reject(request.error));
      request.addEventListener('success', () => {
        const db = request.result;
        const read = db.transaction('runs').objectStore('runs').get(id);
        read.addEventListener('success', () => {
          resolve(read.result?.checkpoint);
          db.close();
        });
        read.addEventListener('error', () => {
          reject(read.error);
          db.close();
        });
      });
    });
  });
}

export async function importOfflineMission(page: Page) {
  const mission = CURATED_PHYSICAL_MISSIONS[0];
  const level = authoredId(AUTHORED.findIndex((entry) => entry.level === mission.level));
  const design = levelBlueprint(level);
  for (const part of mission.solution) assert.equal(applyEdit(design, level, { t: 'put', part }), true);
  const backup = { schemaVersion: 1, catalogVersion: 1, name: 'Offline mission fixture', savedAt: 1, level, design };
  await openPanel(page, 'inspector');
  const backups = page.locator('#blueprint-backups-panel');
  if ((await backups.locator('details').first().getAttribute('open')) === null)
    await backups.locator('summary').click();
  await backups.getByLabel('Import blueprint', { exact: true }).setInputFiles({
    name: 'mission.kinetic.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await backups.getByRole('button', { name: 'Import as separate backup', exact: true }).click();
  await backups.getByText('Imported as a separate local backup.', { exact: true }).waitFor();
  const projects = page.locator('#local-drafts-panel');
  if ((await projects.locator('details').first().getAttribute('open')) === null)
    await projects.locator('summary').click();
  await projects.getByLabel('Backup to edit', { exact: true }).selectOption({ label: backup.name });
  const before = page.url();
  await projects.getByRole('button', { name: 'Edit backup locally', exact: true }).click();
  await page.waitForURL((url) => url.href !== before && url.searchParams.has('draft'));
  await localReady(page);
}
