import { completed } from './outbox-idb.ts';
import type { SavedCustomAttempt } from './custom-attempt-record.ts';
import { customError } from '../shared/machine-custom-error.ts';

export const CUSTOM_ATTEMPT_STORE = 'attempts';
export const CUSTOM_ATTEMPT_LIMIT = 32;

// Insertion and capacity checks share one serialized readwrite transaction.
// Recovery updates reuse only their own session ID and need no extra slot.
export async function commitCustomAttempt(db: IDBDatabase, attempt: SavedCustomAttempt, replace: boolean) {
  const tx = db.transaction(CUSTOM_ATTEMPT_STORE, 'readwrite');
  const done = completed(tx);
  const store = tx.objectStore(CUSTOM_ATTEMPT_STORE);
  let full = false;
  function insert() {
    const count = store.count();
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
  }
  if (replace) {
    const existing = store.getKey(attempt.id);
    existing.addEventListener('success', () => {
      try {
        if (existing.result === undefined) insert();
        else store.put(attempt);
      } catch {
        tx.abort();
      }
    });
  } else insert();
  try {
    await done;
  } catch (error) {
    if (full) throw customError('saveLimit', { cause: error });
    throw error;
  }
  return attempt;
}
