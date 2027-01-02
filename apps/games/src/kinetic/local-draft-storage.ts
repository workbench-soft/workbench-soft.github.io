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
  private pending = 0;
  private closing = false;

  constructor(private readonly connection: IDBDatabase) {}

  private get db() {
    if (this.closing) throw new DOMException('Draft storage closed', 'InvalidStateError');
    return this.connection;
  }

  // Renames and level changes can load code or mission data before starting their transaction.
  private async change(id: string, revision: number, change: Parameters<typeof changeDraft>[3]) {
    const db = this.db;
    this.pending++;
    try {
      return await changeDraft(db, id, revision, change);
    } finally {
      this.pending--;
      if (this.closing && !this.pending) this.connection.close();
    }
  }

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
    return this.change(id, expectedRevision, { command });
  }
  rename(id: string, expectedRevision: number, name: string) {
    return this.change(id, expectedRevision, { name });
  }
  duplicate(id: string, expectedRevision: number, name?: string) {
    return duplicateDraft(this.db, id, expectedRevision, name);
  }
  history(id: string) {
    return draftHistory(this.db, id);
  }
  restore(id: string, expectedRevision: number, snapshotRevision: number) {
    return this.change(id, expectedRevision, { snapshot: snapshotRevision });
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
    this.closing = true;
    if (!this.pending) this.connection.close();
  }
}
