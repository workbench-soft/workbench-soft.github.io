import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { decodeDraft, type LocalDraft } from './local-draft-record.ts';
import { exportBackup } from './blueprint-backup-file.ts';

export function portableLocalProject(value: LocalDraft) {
  const draft = decodeDraft(value);
  // A file names its source project; importing still creates a separate ID.
  return decodeBackup({ ...draft.backup, projectId: draft.id });
}

export function exportLocalProject(draft: LocalDraft) {
  exportBackup(portableLocalProject(draft));
}
