import { guestProfilePost } from './guest-profile-transport.ts';
import { collectProgressBackup, importProgressBackup } from './progress-backup-storage.ts';
import { decodeProgressBackup } from './progress-backup-record.ts';
import { progressContent } from './progress-sync-merge.ts';

export type ProfileSyncResult =
  | { kind: 'synced'; completed: number; changed: boolean }
  | { kind: 'too-large' | 'failed' | 'session-changed' };
type Deps = { request?: typeof fetch; factory?: IDBFactory };

// Send this device's personal progress; merge the profile's combined copy back.
// Synced results stay personal and unverified, like an imported backup.
export async function syncProfileProgress(profileId: string, deps: Deps = {}): Promise<ProfileSyncResult> {
  const factory = deps.factory ?? indexedDB;
  const local = await collectProgressBackup(factory);
  const post = guestProfilePost(deps.request ?? fetch);
  const response = await post('/games/profile/kinetic/personal-sync', {
    expectedProfileId: profileId,
    progress: local,
  });
  if (response.status === 413) return { kind: 'too-large' };
  if (response.status === 409) return { kind: 'session-changed' };
  if (!response.ok) return { kind: 'failed' };
  const remote = decodeProgressBackup((await response.json())?.progress);
  const changed = progressContent(remote) !== progressContent(local);
  if (changed) await importProgressBackup(remote, factory);
  return { kind: 'synced', completed: remote.completed.length, changed };
}

// At most one sync per interval; a request during a run queues one more run.
export class SyncThrottle {
  private last = -Infinity;
  private timer?: ReturnType<typeof setTimeout>;
  private running = false;
  private queued = false;
  private queuedForce = false;
  private disposed = false;

  constructor(
    private readonly run: () => Promise<void>,
    private readonly interval = 30_000,
    private readonly now = () => Date.now(),
  ) {}

  request(force = false) {
    if (this.disposed) return;
    if (this.running) {
      this.queued = true;
      this.queuedForce ||= force;
      return;
    }
    const wait = force ? 0 : this.last + this.interval - this.now();
    if (wait > 0) {
      this.timer ??= setTimeout(() => {
        this.timer = undefined;
        this.request();
      }, wait);
      return;
    }
    clearTimeout(this.timer);
    this.timer = undefined;
    void this.start();
  }

  private async start() {
    this.running = true;
    this.last = this.now();
    try {
      await this.run();
    } finally {
      this.running = false;
      if (this.queued) {
        const force = this.queuedForce;
        this.queued = this.queuedForce = false;
        this.request(force);
      }
    }
  }

  // A closed panel or a changed profile must not sync afterwards, queued requests included.
  dispose() {
    this.disposed = true;
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
