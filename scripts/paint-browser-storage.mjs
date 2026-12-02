import assert from 'node:assert/strict';

export async function verifyRecovery(page) {
  const result = await page.evaluate(async () => {
    const { openRecoveryDatabase, runRecoveryTransaction, listRecoveryDrafts } = await import(
      '/paint/modules/recovery-store.js'
    );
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
        store.put({ id: 'browser-new', updated: 2, project: { version: 1 } }),
      );
      const entries = await listRecoveryDrafts(db, 'browser-new');
      const readBack = await new Promise((resolve, reject) => {
        const request = legacy.transaction('drafts', 'readonly').objectStore('drafts').get('browser-new');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      return { draft, entries, readBack };
    } finally {
      await runRecoveryTransaction(db, 'readwrite', (store) =>
        Promise.all([store.delete('browser-legacy'), store.delete('browser-new')]),
      );
      legacy.close();
      db.close();
    }
  });
  assert.equal(result.draft.project.version, 1);
  assert.deepEqual(result.entries, [{ id: 'browser-legacy', updated: 1 }]);
  assert.equal(result.readBack.id, 'browser-new');
  console.log('Native IndexedDB and idb recovery schema interoperability passed');
}
