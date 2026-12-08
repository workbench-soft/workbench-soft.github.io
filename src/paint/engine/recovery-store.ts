import { openDB } from '../vendor/idb/index.js';
import { readRecoveryDrafts } from './recovery-drafts.js';
import { runRecoveryTransaction } from './recovery-transaction.js';
import type { RecoveryDatabase, RecoverySchema, RecoveryStore } from '../editor/recovery-types.js';

export { runRecoveryTransaction } from './recovery-transaction.js';
export { writeRecoveryProject, deleteRecoveryProject } from './recovery-drafts.js';

const DATABASE = 'workbench-paint-recovery';
const STORE = 'drafts';

// Preserve the existing native IndexedDB schema.
export function openRecoveryDatabase(onUnavailable = () => {}) {
  return new Promise<RecoveryDatabase>((resolve, reject) => {
    let blocked = false;
    let connection: RecoveryDatabase | undefined;
    openDB<RecoverySchema>(DATABASE, 1, {
      upgrade(db) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('updated', 'updated');
      },
      blocked() {
        blocked = true;
        reject(new Error('Browser storage is blocked.'));
      },
      blocking() {
        connection?.close();
        onUnavailable();
      },
      terminated: onUnavailable,
    }).then((db) => {
      connection = db;
      if (blocked) db.close();
      else resolve(db);
    }, reject);
  });
}

export function listRecoveryDrafts(db: RecoveryDatabase, ownId: string) {
  return runRecoveryTransaction(db, 'readonly', (store: RecoveryStore<'readonly'>) => readRecoveryDrafts(store, ownId));
}
