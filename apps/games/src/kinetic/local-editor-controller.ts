import type { Command } from '../shared/machine-commands.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { editDraft, type LocalDraft } from './local-draft-record.ts';
import type { SaveStatus } from './save-status.ts';
import { saveLocalEdit, type LocalWrite, type OpenLocalEditorStorage } from './local-editor-write.ts';
import { refreshLocalEditor } from './local-editor-refresh.ts';
import { reportSettlement, type EditSettlement } from './outbox-settlement.ts';

export type LocalEditorHooks = {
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
  private deleteRevision?: number;
  constructor(
    public draft: LocalDraft,
    private readonly open: OpenLocalEditorStorage,
    private readonly hooks: LocalEditorHooks,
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
    return this.begin({ command, attempted });
  }
  get deletionUndoId() {
    if (!this.blocked && this.deleteRevision === this.draft.revision) return this.draft.id + '/' + this.draft.revision;
  }
  undoDeletion(id: string) {
    return id === this.deletionUndoId && this.begin({ snapshot: this.draft.revision - 1 });
  }
  private begin(write: LocalWrite) {
    this.busy = true;
    this.hooks.status('local-saving');
    this.hooks.changed();
    void this.commit(write);
    return true;
  }
  private async commit(write: LocalWrite) {
    let status: SaveStatus = 'local-error';
    let saved = false;
    try {
      const result = await saveLocalEdit(this.open, this.draft, write);
      ({ draft: this.draft, status, saved } = result);
      if ('snapshot' in write && !saved)
        this.hooks.notice('The deletion could not be undone. Review the saved project.');
    } catch {
      this.hooks.notice(
        'command' in write
          ? 'Local saving did not complete. Your attempted edit is available in Local projects.'
          : 'The deletion could not be undone. Reopen the local project before trying again.',
      );
    }
    if (status !== 'local-saved' && status !== 'local-conflict-saved' && 'attempted' in write)
      this.recovery = write.attempted.backup;
    if (saved && 'command' in write && (write.command.t === 'delete-parts' || write.command.t === 'delete'))
      this.deleteRevision = this.draft.revision;
    try {
      await this.hooks.apply(this.draft);
      if ('command' in write) {
        if (saved) this.hooks.committed?.(this.draft, write.command);
        reportSettlement(this.hooks.settled, write.command, saved);
      } else if (saved) this.hooks.notice('Deletion undone.');
    } catch {
      this.hooks.notice('The saved design could not be displayed. Reopen the local project to recover it.');
    } finally {
      this.busy = false;
      this.hooks.status(status);
      this.hooks.changed();
    }
  }
  async refresh() {
    await refreshLocalEditor(this, this.open, this.hooks);
  }
  discardRecovery() {
    if (this.busy) return;
    this.recovery = undefined;
    this.hooks.status('local-saved');
    this.hooks.changed();
  }
}
