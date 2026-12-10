import type { Command } from '../shared/machine-commands.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { LocalDraftStorage } from './local-draft-storage.ts';
import type { SaveStatus } from './save-status.ts';
import { preserveLocalConflict } from './local-edit-recovery.ts';

export type OpenLocalEditorStorage = () => Promise<
  Pick<LocalDraftStorage, 'edit' | 'read' | 'create' | 'restore' | 'close'>
>;
export type LocalWrite = { command: Command; attempted: LocalDraft } | { snapshot: number };

export async function saveLocalEdit(open: OpenLocalEditorStorage, draft: LocalDraft, write: LocalWrite) {
  const db = await open();
  try {
    const outcome =
      'command' in write
        ? await db.edit(draft.id, draft.revision, write.command)
        : await db.restore(draft.id, draft.revision, write.snapshot);
    if (outcome.kind === 'missing') throw new Error('Local project was removed.');
    let status: SaveStatus = 'local-error';
    if (outcome.kind === 'saved') status = 'local-saved';
    else if (outcome.kind === 'conflict') {
      status = 'command' in write ? await preserveLocalConflict(db, write.attempted.backup) : 'local-saved';
    }
    return { draft: outcome.draft, status, saved: outcome.kind === 'saved' };
  } finally {
    db.close();
  }
}
