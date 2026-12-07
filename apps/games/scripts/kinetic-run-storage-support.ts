import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { ControlledLocalRun } from '../src/kinetic/local-run-record.ts';
import type { LocalDraft } from '../src/kinetic/local-draft-record.ts';
import type { PendingRun } from '../src/kinetic/run-outbox-record.ts';

export async function runRows<T>(page: Page, database: string, store: string): Promise<T[]> {
  return page.evaluate(
    ({ database: databaseName, store: storeName }) =>
      new Promise<T[]>((resolve, reject) => {
        const request = indexedDB.open(databaseName);
        request.addEventListener('upgradeneeded', () => request.transaction?.abort());
        request.addEventListener('error', () => reject(request.error));
        request.addEventListener('success', () => {
          const db = request.result;
          const read = db.transaction(storeName).objectStore(storeName).getAll();
          read.addEventListener('success', () => {
            resolve(read.result);
            db.close();
          });
          read.addEventListener('error', () => {
            reject(read.error);
            db.close();
          });
        });
      }),
    { database, store },
  );
}
export const runPending = (page: Page) => runRows<PendingRun>(page, 'kinetic-run-outbox-v1', 'pending');
export async function localRunRecord(page: Page) {
  const id = new URL(page.url()).searchParams.get('draft');
  const record = (await runRows<ControlledLocalRun>(page, 'kinetic-local-drafts-v1', 'runs')).find(
    (row) => row.id === id,
  );
  assert.ok(record, 'The actual IndexedDB contains a saved local run');
  return record;
}
export async function localRunDraft(page: Page) {
  const id = new URL(page.url()).searchParams.get('draft');
  const record = (await runRows<LocalDraft>(page, 'kinetic-local-drafts-v1', 'drafts')).find((row) => row.id === id);
  assert.ok(record, 'The actual IndexedDB contains the local blueprint');
  return record;
}
