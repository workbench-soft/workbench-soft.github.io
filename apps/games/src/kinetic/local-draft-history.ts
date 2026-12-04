import { decodeDraft, type LocalDraft } from './local-draft-record.ts';
import { DRAFT_HISTORY, DRAFT_LEGACY, LOCAL_HISTORY_LIMIT, LOCAL_RUN_STORE } from './local-draft-database.ts';

export function recoverySnapshot(id: string, revision: number, ...values: unknown[]) {
  for (const value of values) {
    try {
      const draft = decodeDraft(value);
      if (draft.id === id && draft.revision === revision) return draft;
    } catch {
      // A damaged recent copy must not hide the original migration backup.
    }
  }
}

export function rememberDraft(tx: IDBTransaction, draft: LocalDraft) {
  const store = tx.objectStore(DRAFT_HISTORY);
  store.put(draft);
  const request = store.index('project').getAllKeys(draft.id);
  request.addEventListener('success', () => {
    try {
      const keys = request.result.toSorted((a, b) => Number((b as IDBValidKey[])[1]) - Number((a as IDBValidKey[])[1]));
      for (const key of keys.slice(LOCAL_HISTORY_LIMIT)) store.delete(key);
    } catch {
      tx.abort();
    }
  });
}

export function forgetDraftHistory(tx: IDBTransaction, id: string) {
  const store = tx.objectStore(DRAFT_HISTORY);
  const request = store.index('project').getAllKeys(id);
  request.addEventListener('success', () => {
    try {
      for (const key of request.result) store.delete(key);
    } catch {
      tx.abort();
    }
  });
  tx.objectStore(DRAFT_LEGACY).delete(id);
  tx.objectStore(LOCAL_RUN_STORE).delete(id);
}
