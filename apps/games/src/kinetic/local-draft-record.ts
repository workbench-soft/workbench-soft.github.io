import { decodeBackup, type BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { applyEdit, type Command } from '../shared/machine-commands.ts';
import { isLevel, levelBlueprint } from '../shared/machine-levels.ts';
import { seed } from '../shared/machine.ts';

export type LocalDraft = {
  schemaVersion: 1;
  id: string;
  revision: number;
  backup: BlueprintBackup;
};

export function decodeDraft(value: unknown): LocalDraft {
  if (!value || typeof value !== 'object') throw new Error('Invalid local draft');
  const draft = value as LocalDraft;
  if (
    draft.schemaVersion !== 1 ||
    !isCommandId(draft.id) ||
    !Number.isSafeInteger(draft.revision) ||
    draft.revision < 0
  ) {
    throw new Error('Invalid local draft');
  }
  return {
    schemaVersion: 1,
    id: draft.id,
    revision: draft.revision,
    backup: decodeBackup(draft.backup),
  };
}

export function newDraft(backup: BlueprintBackup, id: string = crypto.randomUUID()): LocalDraft {
  return decodeDraft({ schemaVersion: 1, id, revision: 0, backup });
}

// Local commands use the same inventory, immutable parts and connection rules as rooms.
export function editDraft(draft: LocalDraft, command: Command, now: number): LocalDraft | undefined {
  if (draft.revision >= Number.MAX_SAFE_INTEGER) return;
  const backup = structuredClone(draft.backup);
  if (command.t === 'level' && isLevel(command.level) && command.level !== backup.level) {
    backup.level = command.level;
    backup.design = command.level === -1 ? seed() : levelBlueprint(command.level);
    delete backup.mission;
  } else if (command.t === 'reset-mission' && backup.level !== -1) {
    const initial = levelBlueprint(backup.level);
    if ((initial.space ?? 'planar') !== (backup.design.space ?? 'planar')) return;
    backup.design = initial;
  } else if (!applyEdit(backup.design, backup.level, command)) {
    return;
  }
  backup.savedAt = Math.max(now, backup.savedAt);
  return decodeDraft({ ...draft, revision: draft.revision + 1, backup });
}
