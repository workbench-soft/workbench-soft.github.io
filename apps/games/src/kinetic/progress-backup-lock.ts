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
  if (destructive)
    return Promise.reject(
      Error(
        'This browser cannot coordinate progress deletion across tabs. Update the browser and retry. Export progress and projects before clearing site data in browser settings.',
      ),
    );
  return operation();
}
