import { progressBackupCopy } from './progress-backup-copy.ts';
export type ProgressLock = {
  request<T>(name: string, operation: () => Promise<T>): Promise<T>;
};

export const PROGRESS_LOCK = 'kinetic-progress-transfer-v1';

export function coordinateProgress<T>(
  operation: () => Promise<T>,
  destructive: boolean,
  locks: ProgressLock | null | undefined = globalThis.navigator?.locks,
): Promise<T> {
  if (locks) return locks.request(PROGRESS_LOCK, operation);
  if (destructive) return Promise.reject(Error(progressBackupCopy().noLocks));
  return operation();
}
