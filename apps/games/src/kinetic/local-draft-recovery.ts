import { completed } from './outbox-idb.ts';
import { decodeDraft, type LocalDraft } from './local-draft-record.ts';
import { nextDraft, type DraftEditResult } from './local-draft-change.ts';
import { DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY, LOCAL_RUN_STORE } from './local-draft-database.ts';
import { forgetDraftHistory, recoverySnapshot } from './local-draft-history.ts';

function validDraft(value: unknown): LocalDraft | undefined {
  try {
    return decodeDraft(value);
  } catch {
    return;
  }
}

export async function recoverCorruptDraft(db: IDBDatabase, id: string, revision: number): Promise<DraftEditResult> {
  const tx = db.transaction([DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY], 'readwrite');
  const done = completed(tx);
  const store = tx.objectStore(DRAFT_STORE);
  const current = store.get(id);
  const snapshot = tx.objectStore(DRAFT_HISTORY).get([id, revision]);
  const legacy = tx.objectStore(DRAFT_LEGACY).get(id);
  let outcome: DraftEditResult = { kind: 'missing' };
  legacy.addEventListener('success', () => {
    const healthy = validDraft(current.result);
    if (healthy) {
      outcome = { kind: 'conflict', draft: healthy };
      return;
    }
    const previous = recoverySnapshot(id, revision, snapshot.result, legacy.result);
    if (!previous) return;
    const storedRevision = current.result?.revision;
    const floor = Number.isSafeInteger(storedRevision) && storedRevision >= 0 ? storedRevision : revision;
    const next = nextDraft({ ...previous, revision: Math.max(floor, revision) }, previous.backup);
    if (!next) {
      outcome = { kind: 'invalid', draft: previous };
      return;
    }
    try {
      store.put(next);
      outcome = { kind: 'saved', draft: next };
    } catch {
      tx.abort();
    }
  });
  await done;
  return outcome;
}

export async function removeDraft(db: IDBDatabase, id: string, revision?: number) {
  const tx = db.transaction([DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY, LOCAL_RUN_STORE], 'readwrite');
  const done = completed(tx);
  const store = tx.objectStore(DRAFT_STORE);
  const request = store.get(id);
  let removed = false;
  request.addEventListener('success', () => {
    if (request.result === undefined) return;
    const draft = validDraft(request.result);
    if (revision === undefined ? !!draft : !draft || draft.revision !== revision) return;
    try {
      store.delete(id);
      forgetDraftHistory(tx, id);
      removed = true;
    } catch {
      tx.abort();
    }
  });
  await done;
  return removed;
}
