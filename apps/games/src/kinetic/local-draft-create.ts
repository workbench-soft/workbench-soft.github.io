import { completed } from './outbox-idb.ts';
import { decodeDraft, newDraft, type LocalDraft } from './local-draft-record.ts';
import { DRAFT_STORE, LOCAL_DRAFT_LIMIT } from './local-draft-database.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import type { DraftEditResult } from './local-draft-change.ts';
import { localProjectCopy } from './local-project-copy.ts';

function addDraft(tx: IDBTransaction, draft: LocalDraft, fail: () => void) {
  const store = tx.objectStore(DRAFT_STORE);
  const count = store.count();
  count.addEventListener('success', () => {
    try {
      if (count.result >= LOCAL_DRAFT_LIMIT) fail();
      else store.add(draft);
    } catch {
      tx.abort();
    }
  });
}

function capacityError(error: unknown) {
  return new Error(localProjectCopy().limit, { cause: error });
}

export async function createDraft(db: IDBDatabase, backup: BlueprintBackup) {
  const draft = newDraft(backup);
  const tx = db.transaction(DRAFT_STORE, 'readwrite');
  const done = completed(tx);
  let full = false;
  addDraft(tx, draft, () => {
    full = true;
    tx.abort();
  });
  try {
    await done;
  } catch (error) {
    throw full ? capacityError(error) : error;
  }
  return draft;
}

export async function duplicateDraft(
  db: IDBDatabase,
  id: string,
  revision: number,
  name?: string,
): Promise<DraftEditResult> {
  const tx = db.transaction(DRAFT_STORE, 'readwrite');
  const done = completed(tx);
  const request = tx.objectStore(DRAFT_STORE).get(id);
  let outcome: DraftEditResult = { kind: 'missing' };
  let full = false;
  request.addEventListener('success', () => {
    if (request.result === undefined) return;
    try {
      const draft = decodeDraft(request.result);
      if (draft.revision !== revision) {
        outcome = { kind: 'conflict', draft };
        return;
      }
      let copy: LocalDraft;
      try {
        copy = newDraft({
          ...draft.backup,
          name: name ?? `${draft.backup.name.slice(0, 75)} copy`,
          savedAt: Date.now(),
        });
      } catch {
        outcome = { kind: 'invalid', draft };
        return;
      }
      addDraft(tx, copy, () => {
        full = true;
        tx.abort();
      });
      outcome = { kind: 'saved', draft: copy };
    } catch {
      tx.abort();
    }
  });
  try {
    await done;
  } catch (error) {
    throw full ? capacityError(error) : error;
  }
  return outcome;
}
