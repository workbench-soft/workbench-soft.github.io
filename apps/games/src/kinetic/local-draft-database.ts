import { result } from './outbox-idb.ts';
import { localProjectCopy } from './local-project-copy.ts';

export const DRAFT_DATABASE = 'kinetic-local-drafts-v1';
export const DRAFT_STORE = 'drafts';
export const DRAFT_HISTORY = 'history';
export const DRAFT_LEGACY = 'legacy-v1';
export const LOCAL_RUN_STORE = 'runs';
export const LOCAL_DRAFT_LIMIT = 64;
export const LOCAL_HISTORY_LIMIT = 10;

export async function openDraftDatabase(factory: IDBFactory) {
  const request = factory.open(DRAFT_DATABASE, 3);
  request.addEventListener('upgradeneeded', (event) => {
    const db = request.result;
    if (!db.objectStoreNames.contains(DRAFT_STORE)) db.createObjectStore(DRAFT_STORE, { keyPath: 'id' });
    if (!db.objectStoreNames.contains(DRAFT_HISTORY)) {
      db.createObjectStore(DRAFT_HISTORY, { keyPath: ['id', 'revision'] }).createIndex('project', 'id');
    }
    const legacy = db.objectStoreNames.contains(DRAFT_LEGACY)
      ? request.transaction!.objectStore(DRAFT_LEGACY)
      : db.createObjectStore(DRAFT_LEGACY);
    if (!db.objectStoreNames.contains(LOCAL_RUN_STORE)) db.createObjectStore(LOCAL_RUN_STORE, { keyPath: 'id' });
    if (event.oldVersion !== 1) return;
    const cursor = request.transaction!.objectStore(DRAFT_STORE).openCursor();
    cursor.addEventListener('success', () => {
      const entry = cursor.result;
      if (!entry) return;
      // The upgrade commits the original records and new stores together.
      try {
        legacy.add(entry.value, entry.primaryKey);
        entry.continue();
      } catch {
        request.transaction!.abort();
      }
    });
  });
  let blocked = false;
  const stalled = new Promise<never>((_, reject) =>
    request.addEventListener(
      'blocked',
      () => {
        blocked = true;
        reject(Error(localProjectCopy().closeTabs));
      },
      { once: true },
    ),
  );
  request.addEventListener('success', () => {
    if (blocked) request.result.close();
  });
  const db = await Promise.race([result(request), stalled]);
  db.addEventListener('versionchange', () => db.close());
  return db;
}
