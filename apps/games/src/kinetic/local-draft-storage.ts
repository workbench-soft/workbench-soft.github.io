import { result } from './outbox-idb.ts';
import { decodeDraft } from './local-draft-record.ts';
import { openDraftDatabase, DRAFT_STORE } from './local-draft-database.ts';
import { changeDraft } from './local-draft-change.ts';
import { createDraft, duplicateDraft } from './local-draft-create.ts';
import { draftLibrary, draftHistory } from './local-draft-library.ts';
import { removeDraft, recoverCorruptDraft } from './local-draft-recovery.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import type { Command } from '../shared/machine-commands.ts';

export { LOCAL_DRAFT_LIMIT, LOCAL_HISTORY_LIMIT } from './local-draft-database.ts';
export type { DraftEditResult } from './local-draft-change.ts';

export async function openLocalDrafts(factory: IDBFactory = indexedDB) {
  return new LocalDraftStorage(await openDraftDatabase(factory));
}

export class LocalDraftStorage {
  constructor(private readonly db: IDBDatabase) {}

  async list() {
    return (await draftLibrary(this.db)).drafts;
  }
  async issues() {
    return (await draftLibrary(this.db)).issues;
  }
  async read(id: string) {
    const value = await result(this.db.transaction(DRAFT_STORE, 'readonly').objectStore(DRAFT_STORE).get(id));
    return value === undefined ? undefined : decodeDraft(value);
  }
  create(backup: BlueprintBackup) {
    return createDraft(this.db, backup);
  }
  edit(id: string, expectedRevision: number, command: Command) {
    return changeDraft(this.db, id, expectedRevision, { command });
  }
  rename(id: string, expectedRevision: number, name: string) {
    return changeDraft(this.db, id, expectedRevision, { name });
  }
  duplicate(id: string, expectedRevision: number, name?: string) {
    return duplicateDraft(this.db, id, expectedRevision, name);
  }
  history(id: string) {
    return draftHistory(this.db, id);
  }
  restore(id: string, expectedRevision: number, snapshotRevision: number) {
    return changeDraft(this.db, id, expectedRevision, { snapshot: snapshotRevision });
  }
  recoverCorrupt(id: string, snapshotRevision: number) {
    return recoverCorruptDraft(this.db, id, snapshotRevision);
  }
  remove(id: string, expectedRevision: number) {
    return removeDraft(this.db, id, expectedRevision);
  }
  removeCorrupt(id: string) {
    return removeDraft(this.db, id);
  }
  close() {
    this.db.close();
  }
}
