import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import { parseBackup } from '../src/shared/machine-blueprint-backup.ts';
import { localReady, newLocalProject, openLocalProjects, placeLocalBall } from './kinetic-local-project-support.ts';

export async function localDraftFaultSmoke(page: Page) {
  await newLocalProject(page, 'Quota recovery');
  const before = await page.locator('#count').textContent();
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'drafts') throw new DOMException('Injected quota failure', 'QuotaExceededError');
      return original.apply(this, args);
    };
  });
  await placeLocalBall(page);
  await page.locator('#save-status[data-status="local-error"]').waitFor();
  assert.equal(await page.locator('#count').textContent(), before);
  const panel = await openLocalProjects(page);
  const download = page.waitForEvent('download');
  await panel.getByRole('button', { name: 'Export attempted edit', exact: true }).click();
  const backup = parseBackup(await readFile(await (await download).path(), 'utf8'));
  assert.equal(backup.design.parts.length, Number(before?.split(' / ')[0]) + 1);
  await panel.getByRole('button', { name: 'Save separate recovery project', exact: true }).click();
  await panel.getByRole('button', { name: 'Export attempted edit', exact: true }).waitFor({ state: 'hidden' });
  await page.reload();
  await localReady(page);
  assert.equal(await page.locator('#count').textContent(), before);
  const projects = await openLocalProjects(page);
  await projects.locator('li').filter({ hasText: 'Quota recovery recovered' }).waitFor();
  await page.evaluate(async () => {
    for (const [database, store] of [
      ['kinetic-local-drafts-v1', 'drafts'],
      ['kinetic-blueprint-backups-v1', 'backups'],
    ]) {
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.open(database);
        request.addEventListener('error', () => reject(request.error));
        request.addEventListener('success', () => {
          const db = request.result;
          const tx = db.transaction(store, 'readwrite');
          tx.objectStore(store).add({ id: crypto.randomUUID(), schemaVersion: 999 });
          tx.addEventListener('complete', () => {
            db.close();
            resolve();
          });
          tx.addEventListener('abort', () => {
            db.close();
            reject(tx.error);
          });
        });
      });
    }
  });
  await projects.getByRole('button', { name: 'Refresh local projects', exact: true }).click();
  await projects
    .getByText('Blueprint backups are unavailable. Local projects remain available.', { exact: true })
    .waitFor();
  await projects.getByRole('region', { name: 'Damaged local project', exact: true }).waitFor();
  assert.ok(await projects.locator('li').count(), 'A damaged backup or project never hides healthy projects');
  page.once('dialog', (dialog) => void dialog.accept());
  await projects.getByRole('button', { name: 'Remove damaged project', exact: true }).click();
  await projects.getByRole('region', { name: 'Damaged local project', exact: true }).waitFor({ state: 'hidden' });
  const missing = new URL(page.url());
  missing.search = '?draft=missing';
  let sockets = 0;
  page.on('websocket', () => sockets++);
  await page.goto(missing.href);
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Local project unavailable');
  assert.equal(new URL(page.url()).searchParams.has('room'), false);
  assert.equal(sockets, 0, 'Invalid local project routing never creates or joins an online workshop');
  await openLocalProjects(page);
  await page.locator('#local-drafts-panel li').first().waitFor();
  assert.ok(await page.locator('#local-drafts-panel li').count(), 'Healthy local projects remain available');
}
