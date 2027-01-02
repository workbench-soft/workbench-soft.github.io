import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { countText } from '../src/components/kinetic/count-text.ts';
import progressEn from '../src/kinetic/i18n/text/progress-panel/en.ts';
import { importOfflineMission, localReady, locallySaved } from './kinetic-offline-project-support.ts';

export async function offlineVictorySmoke(page: Page) {
  await importOfflineMission(page);
  await page.locator('#play').click();
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'VICTORY');
  await locallySaved(page);
  const records = () =>
    page.evaluate(
      () =>
        new Promise<unknown[]>((resolve, reject) => {
          const request = indexedDB.open('kinetic-campaign-notebook-v1');
          request.addEventListener('error', () => reject(request.error));
          request.addEventListener('success', () => {
            const db = request.result;
            const rows = db.transaction('missions').objectStore('missions').getAll();
            rows.addEventListener('success', () => {
              resolve(rows.result);
              db.close();
            });
            rows.addEventListener('error', () => {
              reject(rows.error);
              db.close();
            });
          });
        }),
    );
  await page.waitForFunction(
    (text) => document.getElementById('campaign-progress')?.textContent?.startsWith(text),
    countText('en', 1, progressEn.onDevice),
  );
  const result = (await records())[0] as { completed: boolean; bestResult?: { elapsedMs: number } };
  assert.equal(result.completed, true);
  assert.ok(result.bestResult && result.bestResult.elapsedMs > 0);
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('kinetic-campaign-notebook-v1');
        request.addEventListener('success', () => {
          const db = request.result;
          const tx = db.transaction(['missions', 'runs'], 'readwrite');
          tx.objectStore('missions').clear();
          tx.objectStore('runs').clear();
          tx.addEventListener('complete', () => {
            resolve();
            db.close();
          });
          tx.addEventListener('abort', () => {
            reject(tx.error);
            db.close();
          });
        });
      }),
  );
  await page.reload();
  await localReady(page);
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'VICTORY');
  await page.waitForFunction(
    async () =>
      new Promise<boolean>((resolve) => {
        const request = indexedDB.open('kinetic-campaign-notebook-v1');
        request.addEventListener('success', () => {
          const db = request.result;
          const count = db.transaction('missions').objectStore('missions').count();
          count.addEventListener('success', () => {
            resolve(count.result === 1);
            db.close();
          });
        });
      }),
  );
  assert.deepEqual(await records(), [result]);
  const project = page.url();
  const goal = page.locator('#objective-panel');
  const previousMission = await goal.textContent();
  let prompted = false;
  page.once('dialog', async (dialog) => {
    prompted = true;
    await dialog.dismiss();
  });
  await page.locator('#next-level').click();
  await page.locator('#victory').waitFor({ state: 'detached' });
  await locallySaved(page);
  assert.equal(prompted, false);
  assert.equal(page.url(), project);
  const nextMission = await goal.textContent();
  assert.notEqual(nextMission, previousMission);
  assert.deepEqual(await records(), [result]);
  await page.reload();
  await localReady(page);
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  assert.equal(await goal.textContent(), nextMission);
}
