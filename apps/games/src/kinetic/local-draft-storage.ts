import { completed, result } from './outbox-idb.ts';
import { decodeDraft, editDraft, newDraft, type LocalDraft } from './local-draft-record.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import type { Command } from '../shared/machine-commands.ts';

const DB = 'kinetic-local-drafts-v1';
const STORE = 'drafts';
export const LOCAL_DRAFT_LIMIT = 64;
type EditResult = { kind: 'saved' | 'conflict' | 'invalid'; draft: LocalDraft } | { kind: 'missing' };

export async function openLocalDrafts(factory: IDBFactory = indexedDB) {
  const request = factory.open(DB, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE, { keyPath: 'id' }));
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new LocalDraftStorage(db);
}

export class LocalDraftStorage {
  constructor(private readonly db: IDBDatabase) {}
  async list() {
    const rows = await result(this.db.transaction(STORE, 'readonly').objectStore(STORE).getAll());
    return rows.map(decodeDraft).toSorted((a, b) => b.backup.savedAt - a.backup.savedAt);
  }
  async read(id: string) {
    const value = await result(this.db.transaction(STORE, 'readonly').objectStore(STORE).get(id));
    return value === undefined ? undefined : decodeDraft(value);
  }

  async create(backup: BlueprintBackup) {
    const draft = newDraft(backup);
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(STORE);
    const count = store.count();
    let full = false;
    count.addEventListener('success', () => {
      if (count.result >= LOCAL_DRAFT_LIMIT) {
        full = true;
        tx.abort();
      } else store.add(draft);
    });
    try {
      await done;
    } catch (error) {
      if (full) throw new Error('Local draft limit reached. Export and remove an older draft first.', { cause: error });
      throw error;
    }
    return draft;
  }

  async edit(id: string, expectedRevision: number, command: Command): Promise<EditResult> {
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(STORE);
    const request = store.get(id);
    let outcome: EditResult = { kind: 'missing' };
    request.addEventListener('success', () => {
      if (request.result === undefined) return;
      try {
        const draft = decodeDraft(request.result);
        if (draft.revision !== expectedRevision) {
          outcome = { kind: 'conflict', draft };
          return;
        }
        const next = editDraft(draft, command, Date.now());
        if (!next) {
          outcome = { kind: 'invalid', draft };
          return;
        }
        store.put(next);
        outcome = { kind: 'saved', draft: next };
      } catch {
        tx.abort();
      }
    });
    await done;
    return outcome;
  }

  async remove(id: string, expectedRevision: number) {
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(STORE);
    const request = store.get(id);
    let removed = false;
    request.addEventListener('success', () => {
      if (request.result?.revision !== expectedRevision) return;
      store.delete(id);
      removed = true;
    });
    await done;
    return removed;
  }

  close() {
    this.db.close();
  }
}
