import { completed, result } from './outbox-idb.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';
import {
  validateReplayDocument,
  REPLAY_DOCUMENT_BYTES,
  type ReplayDocument,
} from '../shared/machine-replay-document.ts';

export const REPLAY_STORE_COUNT = 5,
  REPLAY_STORE_BYTES = 1024 * 1024;
export type SavedReplay = { id: string; name: string; savedAt: number; raw: string };
const STORE = 'replays';
const bytes = (raw: string) => new TextEncoder().encode(raw).byteLength;
function entry(value: unknown): SavedReplay {
  const r = value as SavedReplay;
  if (
    !r ||
    !isCommandId(r.id) ||
    typeof r.name !== 'string' ||
    !r.name.trim() ||
    r.name.length > 80 ||
    !Number.isSafeInteger(r.savedAt) ||
    r.savedAt < 0 ||
    r.savedAt > 8640000000000000 ||
    typeof r.raw !== 'string' ||
    bytes(r.raw) > REPLAY_DOCUMENT_BYTES
  )
    throw Error('A saved replay record is unreadable.');
  return { id: r.id, name: r.name, savedAt: r.savedAt, raw: r.raw };
}
export async function openReplays(factory: IDBFactory = globalThis.indexedDB) {
  try {
    const request = factory.open('kinetic-replays-v1', 1);
    request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE, { keyPath: 'id' }));
    const db = await result(request);
    db.addEventListener('versionchange', () => db.close());
    return new ReplayStorage(db);
  } catch (cause) {
    throw Error('Replay storage is unavailable. You can still preview and export a run.', { cause });
  }
}
export class ReplayStorage {
  constructor(private readonly db: IDBDatabase) {}
  async list(): Promise<SavedReplay[]> {
    const values = await result(this.db.transaction(STORE).objectStore(STORE).getAll());
    return values.map(entry).toSorted((a, b) => b.savedAt - a.savedAt);
  }
  async add(document: ReplayDocument) {
    const replay = await validateReplayDocument(document),
      raw = JSON.stringify(replay);
    const saved = { id: crypto.randomUUID(), name: replay.blueprint.name, savedAt: Date.now(), raw };
    const tx = this.db.transaction(STORE, 'readwrite'),
      done = completed(tx),
      store = tx.objectStore(STORE);
    const request = store.getAll();
    let failure: Error | undefined;
    request.addEventListener('success', () => {
      try {
        const records = request.result.map(entry);
        if (
          records.length >= REPLAY_STORE_COUNT ||
          records.reduce((total, item) => total + bytes(item.raw), bytes(raw)) > REPLAY_STORE_BYTES
        )
          throw Error('Replay storage is full. Export and remove an older replay first.');
        store.add(saved);
      } catch (error) {
        failure = error instanceof Error ? error : Error('Replay could not be saved.');
        tx.abort();
      }
    });
    try {
      await done;
    } catch (error) {
      throw failure ?? Error('Replay storage is unavailable. Export this preview to keep it.', { cause: error });
    }
    return saved;
  }
  async remove(id: string) {
    if (!isCommandId(id)) throw Error('Invalid saved replay.');
    const tx = this.db.transaction(STORE, 'readwrite'),
      done = completed(tx);
    tx.objectStore(STORE).delete(id);
    await done;
  }
  close() {
    this.db.close();
  }
}
