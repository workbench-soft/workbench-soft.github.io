import { openLocalRuns } from './local-run-storage.ts';
import { captureLocalRun, restoreLocalRun } from './local-run-recovery.ts';
import type { LocalRun } from './local-run.ts';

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
          return 'The saved run is incompatible. Your blueprint is intact. Start a new run.';
        }
        return record.won || !record.checkpoint ? undefined : 'Local run restored paused at its last checkpoint.';
      }
    } catch {
      this.blocked = true;
      return 'The saved run could not be restored. Your blueprint is intact; duplicate this project to start again.';
    } finally {
      db.close();
    }
  }

  save(run: LocalRun) {
    const snapshot = captureLocalRun(run, 0);
    const task = this.queue.then(async () => {
      if (this.blocked) throw Error('Reload the project or duplicate it before saving another run.');
      const record = await snapshot;
      record.stamp = (this.stamp ?? 0) + 1;
      const db = await openLocalRuns();
      try {
        if (!(await db.write(record, this.stamp))) {
          this.blocked = true;
          throw Error('Another tab saved this project’s run. Reload to recover its latest checkpoint.');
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
