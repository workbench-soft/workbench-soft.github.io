import { openDB } from '../vendor/idb/index.js';

const DATABASE = 'workbench-paint-recovery';
const STORE = 'drafts';

// Preserve the existing native IndexedDB schema.
export function openRecoveryDatabase(onUnavailable = () => {}) {
  return new Promise((resolve, reject) => {
    let blocked = false;
    let connection;
    openDB(DATABASE, 1, {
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

// A successful request alone is not a durable commit.
export async function runRecoveryTransaction(db, mode, action) {
  const tx = db.transaction(STORE, mode);
  const done = tx.done;
  try {
    const [result] = await Promise.all([action(tx.store), done]);
    return result;
  } catch (error) {
    try {
      tx.abort();
    } catch {
      // The transaction may already be inactive.
    }
    await done.catch(() => {});
    throw error;
  }
}

const metadataKey = (id) => 'recent-meta:' + id;

// The index tracks projects only. Small companion records avoid cloning every project's PNG history on list.
export async function writeRecoveryProject(store, project) {
  await Promise.all([
    store.put(project),
    store.put({ id: metadataKey(project.id), name: project.name }),
  ]);
}

export async function deleteRecoveryProject(store, id) {
  await Promise.all([store.delete(id), store.delete(metadataKey(id))]);
}

export function listRecoveryDrafts(db, ownId) {
  return runRecoveryTransaction(db, 'readonly', async (store) => {
    const entries = [];
    let cursor = await store.index('updated').openKeyCursor(null, 'prev');
    while (cursor) {
      if (cursor.primaryKey !== ownId) {
        const metadata = await store.get(metadataKey(cursor.primaryKey));
        entries.push({
          id: cursor.primaryKey,
          updated: cursor.key,
          ...(metadata?.name ? { name: metadata.name } : {}),
        });
      }
      cursor = await cursor.continue();
    }
    return entries;
  });
}
