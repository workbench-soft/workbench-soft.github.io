import { decodeAutosave } from './autosave-record.ts';
import type { EditorState } from './state.ts';
import { localBackupCopy } from './local-backup-copy.ts';
import { fill } from './i18n/define.ts';

export function captureAutosave(s: EditorState, rev: number) {
  return decodeAutosave({
    schemaVersion: 1,
    room: s.room,
    rev,
    backup: {
      schemaVersion: 1,
      catalogVersion: 1,
      name: fill(localBackupCopy().autosaveName, { room: s.room.slice(0, 8) }),
      savedAt: Date.now(),
      level: s.level,
      design: s.design,
    },
  });
}
