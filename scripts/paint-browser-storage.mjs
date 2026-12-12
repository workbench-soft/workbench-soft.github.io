import assert from 'node:assert/strict';
import { verifyLegacyRecovery } from './paint-browser-legacy-recovery.mjs';
import { verifyModelCache } from './paint-browser-model-cache.mjs';
import { verifyRecentBusySettings } from './paint-browser-recent-busy-settings.mjs';
import { verifyRecentDeletionFailure } from './paint-browser-recent-delete-failure.mjs';
import { verifyRecentRefreshFailure } from './paint-browser-recent-refresh-failure.mjs';
import { verifyStartupRecoveryFailure } from './paint-browser-startup-recovery.mjs';
import { verifyRecoveryBlobFallback } from './paint-browser-recovery-blob-fallback.mjs';
import { verifyRecentRemovalFocus } from './paint-browser-recent-removal-focus.mjs';
import { verifyRecoveryQuota } from './paint-browser-recovery-quota.mjs';
import { verifyRecoveryPause } from './paint-browser-recovery-pause.mjs';
import { verifyLocalCreationRecentFailure } from './paint-browser-local-creation-recent-failure.mjs';
import { verifyPausedAutosaveFailure } from './paint-browser-paused-autosave-failure.mjs';
import { verifyRecentStorageUnavailable } from './paint-browser-recent-storage-unavailable.mjs';
import { verifyRecoveryConnectionClose } from './paint-browser-recovery-connection-close.mjs';
import { verifyRecoveryReadClose } from './paint-browser-recovery-read-close.mjs';

export async function verifyRecovery(page) {
  const result = await page.evaluate(async () => {
    const {
      openRecoveryDatabase,
      runRecoveryTransaction,
      listRecoveryDrafts,
      writeRecoveryProject,
      deleteRecoveryProject,
    } = await import('/paint/modules/recovery-store.js');
    const db = await openRecoveryDatabase();
    const legacy = await new Promise((resolve, reject) => {
      const request = indexedDB.open('workbench-paint-recovery', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      await new Promise((resolve, reject) => {
        const tx = legacy.transaction('drafts', 'readwrite');
        tx.objectStore('drafts').put({ id: 'browser-legacy', updated: 1, project: { version: 1 } });
        tx.oncomplete = resolve;
        tx.onabort = tx.onerror = () => reject(tx.error);
      });
      const draft = await runRecoveryTransaction(db, 'readonly', (store) => store.get('browser-legacy'));
      await runRecoveryTransaction(db, 'readwrite', (store) =>
        writeRecoveryProject(store, { id: 'browser-new', updated: 2, name: 'New artwork', project: { version: 1 } }),
      );
      const entries = await listRecoveryDrafts(db, 'browser-new');
      const allEntries = await listRecoveryDrafts(db, 'no-current-project');
      const readBack = await new Promise((resolve, reject) => {
        const request = legacy.transaction('drafts', 'readonly').objectStore('drafts').get('browser-new');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      return { draft, entries, allEntries, readBack };
    } finally {
      await runRecoveryTransaction(db, 'readwrite', (store) =>
        Promise.all([deleteRecoveryProject(store, 'browser-legacy'), deleteRecoveryProject(store, 'browser-new')]),
      );
      legacy.close();
      db.close();
    }
  });
  assert.equal(result.draft.project.version, 1);
  assert.deepEqual(result.entries, [{ id: 'browser-legacy', updated: 1 }]);
  assert.equal(result.readBack.id, 'browser-new');
  assert.deepEqual(result.allEntries[0], { id: 'browser-new', updated: 2, name: 'New artwork' });
  console.log('Native IndexedDB and idb recovery schema interoperability passed');
  await verifyModelCache(page.context().browser(), page.url());
  await verifyRecentDeletionFailure(page.context().browser(), page.url());
  await verifyLegacyRecovery(page.context().browser(), page.url());
  await verifyRecentRefreshFailure(page.context().browser(), page.url());
  await verifyStartupRecoveryFailure(page.context().browser(), page.url());
  await verifyRecoveryBlobFallback(page.context().browser(), page.url());
  await verifyRecentRemovalFocus(page.context().browser(), page.url());
  await verifyRecoveryQuota(page.context().browser(), page.url());
  await verifyRecoveryPause(page.context().browser(), page.url());
  await verifyLocalCreationRecentFailure(page.context().browser(), page.url());
  await verifyPausedAutosaveFailure(page.context().browser(), page.url());
  await verifyRecentStorageUnavailable(page.context().browser(), page.url());
  await verifyRecoveryConnectionClose(page.context().browser(), page.url());
  await verifyRecoveryReadClose(page.context().browser(), page.url());
  if (process.env.PAINT_BROWSER_DIST === '1') await verifyRecentBusySettings(page.context().browser(), page.url());
}
