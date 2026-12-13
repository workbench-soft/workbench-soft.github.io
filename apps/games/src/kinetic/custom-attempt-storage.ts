import { completed, result } from './outbox-idb.ts';
import type { ReferenceWire } from '../shared/machine-puzzle-builder.ts';
import { commitCustomAttempt, CUSTOM_ATTEMPT_STORE as STORE } from './custom-attempt-write.ts';
export { CUSTOM_ATTEMPT_LIMIT } from './custom-attempt-write.ts';
import { decodeCustomAttempt, newCustomAttempt, type SavedCustomAttempt } from './custom-attempt-record.ts';
import type { PlayerChallenge } from '../shared/machine-custom-player.ts';
import type { Part } from '../shared/machine.ts';
import { customError } from '../shared/machine-custom-error.ts';

export type AttemptStoreKind = 'checkpoint' | 'recovery';
const DATABASES = { checkpoint: 'kinetic-custom-attempts-v1', recovery: 'kinetic-custom-recovery-v1' };

export async function openCustomAttempts(factory: IDBFactory = indexedDB, kind: AttemptStoreKind = 'checkpoint') {
  const request = factory.open(DATABASES[kind], 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE, { keyPath: 'id' }));
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new CustomAttemptStorage(db, kind);
}

export class CustomAttemptStorage {
  constructor(
    private readonly db: IDBDatabase,
    private readonly kind: AttemptStoreKind = 'checkpoint',
  ) {}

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

  async save(challenge: PlayerChallenge, placed: readonly Part[], wires: readonly ReferenceWire[] = []) {
    if (this.kind !== 'checkpoint') throw customError('saveKind');
    return commitCustomAttempt(this.db, newCustomAttempt(challenge, placed, undefined, wires), false);
  }

  async writeRecovery(
    id: string,
    challenge: PlayerChallenge,
    placed: readonly Part[],
    wires: readonly ReferenceWire[] = [],
  ) {
    if (this.kind !== 'recovery') throw customError('saveKind');
    return commitCustomAttempt(this.db, newCustomAttempt(challenge, placed, id, wires), true);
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

export async function withCustomAttempts<T>(
  action: (store: CustomAttemptStorage) => Promise<T>,
  kind: AttemptStoreKind = 'checkpoint',
) {
  const store = await openCustomAttempts(indexedDB, kind);
  try {
    return await action(store);
  } finally {
    store.close();
  }
}
