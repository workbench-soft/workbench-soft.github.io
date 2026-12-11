import { openLocalRuns } from './local-run-storage.ts';
import { captureLocalRun, restoreLocalRun } from './local-run-recovery.ts';
import type { LocalRun } from './local-run.ts';
import { localRunCopy } from './local-run-copy.ts';

export class LocalRunPersistence {
  private stamp?: number;
  private queue = Promise.resolve();
  private blocked = false;

  async load(run: LocalRun) {
    await this.queue;
    const db = await openLocalRuns();
    try {
      const record = await db.read(run.draft.id);
      this.stamp = record?.stamp;
      this.blocked = false;
      if (record && record.revision === run.draft.revision) {
        if (!(await restoreLocalRun(run, record))) {
          return localRunCopy().incompatible;
        }
        return record.won || !record.checkpoint ? undefined : localRunCopy().restoredPaused;
      }
    } catch {
      this.blocked = true;
      return localRunCopy().notRestored;
    } finally {
      db.close();
    }
  }

  save(run: LocalRun) {
    const snapshot = captureLocalRun(run, 0);
    const task = this.queue.then(async () => {
      if (this.blocked) throw Error(localRunCopy().reloadFirst);
      const record = await snapshot;
      record.stamp = (this.stamp ?? 0) + 1;
      const db = await openLocalRuns();
      try {
        if (!(await db.write(record, this.stamp))) {
          this.blocked = true;
          throw Error(localRunCopy().otherTab);
        }
        this.stamp = record.stamp;
        return record;
      } finally {
        db.close();
      }
    });
    this.queue = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }
}
