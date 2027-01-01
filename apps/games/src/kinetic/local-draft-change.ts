import { completed } from './outbox-idb.ts';
import { decodeDraft, editDraft, type LocalDraft } from './local-draft-record.ts';
import { DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY, LOCAL_RUN_STORE } from './local-draft-database.ts';
import { rememberDraft, recoverySnapshot } from './local-draft-history.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import type { Command } from '../shared/machine-commands.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';

export type DraftEditResult = { kind: 'saved' | 'conflict' | 'invalid'; draft: LocalDraft } | { kind: 'missing' };
type Change = { command: Command } | { name: string } | { snapshot: number };

export function nextDraft(draft: LocalDraft, backup: BlueprintBackup): LocalDraft | undefined {
  if (draft.revision >= Number.MAX_SAFE_INTEGER) return;
  try {
    return decodeDraft({
      ...draft,
      revision: draft.revision + 1,
      backup: { ...backup, savedAt: Math.max(Date.now(), draft.backup.savedAt) },
    });
  } catch {
    return;
  }
}

export async function changeDraft(
  db: IDBDatabase,
  id: string,
  revision: number,
  change: Change,
): Promise<DraftEditResult> {
  const mission =
    'command' in change && change.command.t === 'level'
      ? await currentMissionProgressIdentity(change.command.level as number)
      : undefined;
  const rename = 'name' in change ? await import('./local-rename-run.ts') : undefined;
  const stores = [DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY];
  if (rename) stores.push(LOCAL_RUN_STORE);
  const tx = db.transaction(stores, 'readwrite');
  const done = completed(tx);
  const store = tx.objectStore(DRAFT_STORE);
  const request = store.get(id);
  let outcome: DraftEditResult = { kind: 'missing' };
  request.addEventListener('success', () => {
    if (request.result === undefined) return;
    try {
      const draft = decodeDraft(request.result);
      if (draft.revision !== revision) {
        outcome = { kind: 'conflict', draft };
        return;
      }
      const save = (next: LocalDraft | undefined) => {
        outcome = { kind: next ? 'saved' : 'invalid', draft: next ?? draft };
        if (!next) return;
        try {
          rememberDraft(tx, draft);
          store.put(next);
          rename?.carryRenamedRun(tx, id, revision);
        } catch {
          tx.abort();
        }
      };
      if ('command' in change) {
        const next = editDraft(draft, change.command, Date.now());
        if (next && mission) next.backup.mission = mission;
        save(next);
      } else if ('name' in change) save(nextDraft(draft, { ...draft.backup, name: change.name }));
      else {
        const snapshot = tx.objectStore(DRAFT_HISTORY).get([id, change.snapshot]);
        const legacy = tx.objectStore(DRAFT_LEGACY).get(id);
        legacy.addEventListener('success', () => {
          const restored = recoverySnapshot(id, change.snapshot, snapshot.result, legacy.result);
          save(restored ? nextDraft(draft, restored.backup) : undefined);
        });
      }
    } catch {
      tx.abort();
    }
  });
  await done;
  return outcome;
}
