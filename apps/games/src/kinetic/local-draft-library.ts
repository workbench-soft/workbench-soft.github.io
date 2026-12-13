import { result } from './outbox-idb.ts';
import { decodeDraft, type LocalDraft } from './local-draft-record.ts';
import { DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY } from './local-draft-database.ts';
import { localProjectCopy } from './local-project-copy.ts';

export type DraftIssue = { id: string; reason: string };

export async function draftLibrary(db: IDBDatabase) {
  const rows = await result(db.transaction(DRAFT_STORE, 'readonly').objectStore(DRAFT_STORE).getAll());
  const drafts: LocalDraft[] = [];
  const issues: DraftIssue[] = [];
  for (const row of rows) {
    try {
      drafts.push(decodeDraft(row));
    } catch {
      issues.push({ id: String(row?.id ?? ''), reason: localProjectCopy().damaged });
    }
  }
  return { drafts: drafts.toSorted((a, b) => b.backup.savedAt - a.backup.savedAt), issues };
}

export async function draftHistory(db: IDBDatabase, id: string) {
  const tx = db.transaction([DRAFT_HISTORY, DRAFT_LEGACY], 'readonly');
  const [rows, legacy] = await Promise.all([
    result(tx.objectStore(DRAFT_HISTORY).index('project').getAll(id)),
    result(tx.objectStore(DRAFT_LEGACY).get(id)),
  ]);
  const snapshots = new Map<number, LocalDraft>();
  for (const value of [legacy, ...rows]) {
    try {
      const draft = decodeDraft(value);
      if (draft.id === id) snapshots.set(draft.revision, draft);
    } catch {
      // A damaged snapshot cannot hide another valid recovery point.
    }
  }
  return [...snapshots.values()].toSorted((a, b) => b.revision - a.revision);
}
