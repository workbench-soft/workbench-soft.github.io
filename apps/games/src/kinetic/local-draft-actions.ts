import { seed } from '../shared/machine.ts';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import type { EditorState } from './state.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { localProjectCopy } from './local-project-copy.ts';

export function currentBackup(s: EditorState, copy: boolean) {
  return decodeBackup({
    schemaVersion: 1,
    catalogVersion: 1,
    name: localProjectCopy().draftName,
    savedAt: Date.now(),
    level: copy ? s.level : -1,
    design: copy ? s.design : seed(),
  });
}

export async function publishDraft(draft: LocalDraft) {
  const db = await openLocalDrafts();
  try {
    const current = await db.read(draft.id);
    if (!current || current.revision !== draft.revision) throw new Error(localProjectCopy().draftChanged);
    return await forkPrivateRoom(current.backup);
  } finally {
    db.close();
  }
}
