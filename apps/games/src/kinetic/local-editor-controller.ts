import type { Command } from '../shared/machine-commands.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { editDraft, type LocalDraft } from './local-draft-record.ts';
import type { LocalDraftStorage } from './local-draft-storage.ts';
import type { SaveStatus } from './save-status.ts';
import { preserveLocalConflict } from './local-edit-recovery.ts';
import { reportSettlement, type EditSettlement } from './outbox-settlement.ts';

type Hooks = {
  apply: (draft: LocalDraft) => Promise<void> | void;
  committed?: (draft: LocalDraft, command: Command) => void;
  status: (status: SaveStatus) => void;
  notice: (message: string) => void;
  changed: () => void;
  settled?: EditSettlement;
};

export class LocalDraftController {
  busy = false;
  recovery?: BlueprintBackup;
  constructor(
    public draft: LocalDraft,
    private readonly open: () => Promise<Pick<LocalDraftStorage, 'edit' | 'read' | 'create' | 'close'>>,
    private readonly hooks: Hooks,
  ) {}
  get blocked() {
    return this.busy || !!this.recovery;
  }
  submit(value: object): boolean {
    if (this.blocked) {
      this.hooks.notice('Finish saving or recover your attempted edit before editing again.');
      return false;
    }
    const command = structuredClone(value) as Command;
    const attempted = editDraft(this.draft, command, Date.now());
    if (!attempted) return false;
    this.busy = true;
    this.hooks.status('local-saving');
    this.hooks.changed();
    void this.commit(command, attempted);
    return true;
  }
  private async commit(command: Command, attempted: LocalDraft) {
    let status: SaveStatus = 'local-error';
    try {
      const db = await this.open();
      try {
        const outcome = await db.edit(this.draft.id, this.draft.revision, command);
        if (outcome.kind === 'missing') throw new Error('Local project was removed.');
        this.draft = outcome.draft;
        if (outcome.kind === 'saved') status = 'local-saved';
        else if (outcome.kind === 'conflict') status = await preserveLocalConflict(db, attempted.backup);
      } finally {
        db.close();
      }
    } catch {
      this.hooks.notice('Local saving did not complete. Your attempted edit is available in Local projects.');
    }
    this.recovery = status === 'local-saved' || status === 'local-conflict-saved' ? undefined : attempted.backup;
    try {
      await this.hooks.apply(this.draft);
      if (status === 'local-saved') this.hooks.committed?.(this.draft, command);
      reportSettlement(this.hooks.settled, command, status === 'local-saved');
    } catch {
      this.hooks.notice('The saved design could not be displayed. Reopen the local project to recover it.');
    } finally {
      this.busy = false;
      this.hooks.status(status);
      this.hooks.changed();
    }
  }
  async refresh() {
    if (this.blocked) return;
    const db = await this.open();
    try {
      const current = await db.read(this.draft.id);
      if (!current) throw new Error('Local project was removed.');
      if (this.blocked || current.revision <= this.draft.revision) return;
      this.busy = true;
      this.draft = current;
      this.hooks.changed();
      try {
        await this.hooks.apply(current);
        this.hooks.status('local-saved');
      } finally {
        this.busy = false;
        this.hooks.changed();
      }
    } finally {
      db.close();
    }
  }
  discardRecovery() {
    if (this.busy) return;
    this.recovery = undefined;
    this.hooks.status('local-saved');
    this.hooks.changed();
  }
}
