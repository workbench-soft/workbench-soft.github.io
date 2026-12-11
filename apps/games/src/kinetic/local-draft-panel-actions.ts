import type { EditorState } from './state.ts';
import type { DraftEditResult, LocalDraftStorage } from './local-draft-storage.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { SavedBackup } from './blueprint-backup-storage.ts';
import { currentBackup, publishDraft } from './local-draft-actions.ts';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { exportBackup } from './blueprint-backup-file.ts';
import { exportLocalProject } from './local-project-export.ts';
import { openDraft, openOnlineRoom } from './local-route.ts';
import { localController, localProjectsChanged } from './local-edit-session.ts';
import { localProjectCopy } from './local-project-copy.ts';
import { fill } from './i18n/define.ts';

type Run = (action?: (db: LocalDraftStorage) => Promise<void>) => Promise<void>;
function saved(outcome: DraftEditResult) {
  if (outcome.kind !== 'saved') throw new Error(localProjectCopy().changedOrFailed);
  localProjectsChanged();
}

export function localDraftPanelActions(s: EditorState, run: Run) {
  const recovery = () => {
    const backup = localController(s)?.recovery;
    if (!backup) throw new Error(localProjectCopy().noRecovery);
    return backup;
  };
  return {
    onOpen: openDraft,
    onCreate: async (name: string, source?: SavedBackup | 'current') => {
      if (source === 'current' && (!s.connected || !s.revision || s.member?.role === 'viewer'))
        throw new Error(localProjectCopy().currentUnavailable);
      const original = source && source !== 'current' ? source.backup : currentBackup(s, !!source);
      const backup = decodeBackup({ ...original, name: name.trim() || original.name, savedAt: Date.now() });
      await run(async (db) => openDraft((await db.create(backup)).id));
    },
    onRemove: (draft: LocalDraft) =>
      run(async (db) => {
        if (!(await db.remove(draft.id, draft.revision))) throw new Error(localProjectCopy().projectChanged);
        if (s.room === 'local-' + draft.id) location.reload();
      }),
    onExport: (draft: LocalDraft) => exportLocalProject(draft),
    onPublish: async (draft: LocalDraft) => openOnlineRoom(await publishDraft(draft)),
    onRename: (draft: LocalDraft, name: string) =>
      run(async (db) => saved(await db.rename(draft.id, draft.revision, name))),
    onDuplicate: (draft: LocalDraft) => run(async (db) => saved(await db.duplicate(draft.id, draft.revision))),
    onHistory: async (id: string) => {
      let history: LocalDraft[] = [];
      await run(async (db) => {
        history = await db.history(id);
      });
      return history;
    },
    onRestore: (draft: LocalDraft, revision: number) =>
      run(async (db) => saved(await db.restore(draft.id, draft.revision, revision))),
    onRefresh: () => run(),
    onExportRecovery: () => exportBackup(recovery()),
    onSaveRecovery: () =>
      run(async (db) => {
        const backup = recovery();
        await db.create({ ...backup, name: fill(localProjectCopy().recovered, { name: backup.name }).slice(0, 80) });
        localController(s)?.discardRecovery();
      }),
    onDiscardRecovery: () => localController(s)?.discardRecovery(),
    onRecoverCorrupt: (id: string, revision: number) =>
      run(async (db) => {
        saved(await db.recoverCorrupt(id, revision));
        if (s.room === 'local-' + id && !localController(s)) location.reload();
      }),
    onRemoveCorrupt: (id: string) =>
      run(async (db) => {
        if (!(await db.removeCorrupt(id))) throw new Error(localProjectCopy().projectChanged);
      }),
  };
}
