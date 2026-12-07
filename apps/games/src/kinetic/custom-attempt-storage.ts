import { completed, result } from './outbox-idb.ts';
import { decodeCustomAttempt, newCustomAttempt, type SavedCustomAttempt } from './custom-attempt-record.ts';
import type { PlayerChallenge } from '../shared/machine-custom-player.ts';
import type { Part } from '../shared/machine.ts';

const DATABASE = 'kinetic-custom-attempts-v1';
const STORE = 'attempts';
export const CUSTOM_ATTEMPT_LIMIT = 32;

export async function openCustomAttempts(factory: IDBFactory = indexedDB) {
  const request = factory.open(DATABASE, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE, { keyPath: 'id' }));
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new CustomAttemptStorage(db);
}

export class CustomAttemptStorage {
  constructor(private readonly db: IDBDatabase) {}

  async list() {
    const values: unknown[] = await result(this.db.transaction(STORE).objectStore(STORE).getAll());
    const attempts: SavedCustomAttempt[] = [];
    const issues: string[] = [];
    for (const value of values) {
      try {
        attempts.push(decodeCustomAttempt(value));
      } catch {
        if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'string') issues.push(value.id);
      }
    }
    return { attempts: attempts.toSorted((a, b) => b.savedAt - a.savedAt), issues };
  }

  async save(challenge: PlayerChallenge, placed: readonly Part[]) {
    const attempt = newCustomAttempt(challenge, placed);
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(STORE);
    const count = store.count();
    let full = false;
    count.addEventListener('success', () => {
      try {
        if (count.result >= CUSTOM_ATTEMPT_LIMIT) {
          full = true;
          tx.abort();
        } else store.add(attempt);
      } catch {
        tx.abort();
      }
    });
    try {
      await done;
    } catch (error) {
      if (full) throw Error('Saved attempt limit reached. Remove an older checkpoint first.', { cause: error });
      throw error;
    }
    return attempt;
  }

  async remove(id: string) {
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    tx.objectStore(STORE).delete(id);
    await done;
  }

  close() {
    this.db.close();
  }
}

export async function withCustomAttempts<T>(action: (store: CustomAttemptStorage) => Promise<T>) {
  const store = await openCustomAttempts();
  try {
    return await action(store);
  } finally {
    store.close();
  }
}
