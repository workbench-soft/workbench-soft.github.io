import { openPersonalProgress } from './personal-progress-storage.ts';
import { openCampaignNotebook } from './campaign-notebook-storage.ts';
import { decodeProgressBackup, importedCompletions, type ProgressBackup } from './progress-backup-record.ts';
import { coordinateProgress, type ProgressLock } from './progress-backup-lock.ts';

export async function collectProgressBackup(factory: IDBFactory = indexedDB): Promise<ProgressBackup> {
  const progress = await openPersonalProgress(factory);
  try {
    const notebook = await openCampaignNotebook(factory);
    try {
      const [completions, records] = await Promise.all([progress.list(), notebook.list()]);
      return decodeProgressBackup({
        kind: 'kinetic-personal-progress',
        schemaVersion: 1,
        catalogVersion: 1,
        savedAt: Date.now(),
        completed: completions.map((entry) => ({
          level: entry.level,
          identities: (entry.versions ?? []).map((version) => version.identity),
        })),
        notebook: records,
      });
    } finally {
      notebook.close();
    }
  } finally {
    progress.close();
  }
}

export async function pendingProgressBackup(factory: IDBFactory = indexedDB) {
  const progress = await openPersonalProgress(factory);
  try {
    const pending = await progress.pending();
    return pending === undefined ? undefined : decodeProgressBackup(pending);
  } finally {
    progress.close();
  }
}

export function importProgressBackup(
  value: ProgressBackup,
  factory: IDBFactory = indexedDB,
  locks?: ProgressLock | null,
) {
  return coordinateProgress(() => mergeProgress(value, factory), false, locks);
}

async function mergeProgress(value: ProgressBackup, factory: IDBFactory) {
  const backup = decodeProgressBackup(value);
  const progress = await openPersonalProgress(factory);
  try {
    // The journal keeps an interrupted merge retryable across the separate databases.
    await progress.stageImport(backup);
    const notebook = await openCampaignNotebook(factory);
    try {
      await notebook.merge(backup.notebook);
    } finally {
      notebook.close();
    }
    await progress.merge(importedCompletions(backup), true);
  } finally {
    progress.close();
  }
}

export function clearLocalProgress(factory: IDBFactory = indexedDB, locks?: ProgressLock | null) {
  return coordinateProgress(() => deleteProgress(factory), true, locks);
}

async function deleteProgress(factory: IDBFactory) {
  const notebook = await openCampaignNotebook(factory);
  try {
    await notebook.clear();
  } finally {
    notebook.close();
  }
  const progress = await openPersonalProgress(factory);
  try {
    await progress.clear();
  } finally {
    progress.close();
  }
}
