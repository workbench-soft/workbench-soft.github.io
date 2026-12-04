import type { ProgressLock } from './progress-backup-lock.ts';

export function progressTestLock(after?: () => Promise<void>): ProgressLock {
  let queue = Promise.resolve();
  return {
    request<T>(_name: string, operation: () => Promise<T>) {
      const task = queue.then(async () => {
        const value = await operation();
        await after?.();
        return value;
      });
      queue = task.then(
        () => undefined,
        () => undefined,
      );
      return task;
    },
  };
}
