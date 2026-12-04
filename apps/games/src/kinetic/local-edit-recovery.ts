import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import type { LocalDraftStorage } from './local-draft-storage.ts';

export async function preserveLocalConflict(db: Pick<LocalDraftStorage, 'create'>, backup: BlueprintBackup) {
  try {
    await db.create({ ...backup, name: (backup.name + ' recovered').slice(0, 80) });
    return 'local-conflict-saved' as const;
  } catch {
    return 'local-conflict' as const;
  }
}
