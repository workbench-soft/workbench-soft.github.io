export function offlineTimers(context: OfflineAudioContext) {
  const originalSet = window.setTimeout;
  const originalClear = window.clearTimeout;
  const jobs = new Map<number, () => void>();
  const batches = new Map<number, number[]>();
  let sequence = 0;
  let error: unknown;
  const schedule = (callback: () => void, delay: number) => {
    const id = ++sequence;
    jobs.set(id, callback);
    const quantum = Math.max(
      Math.floor((context.currentTime * context.sampleRate) / 128) + 1,
      Math.ceil(((context.currentTime + Math.max(0, delay) / 1000) * context.sampleRate) / 128),
    );
    if (quantum * 128 >= context.length) return id;
    const pending = batches.get(quantum);
    if (pending) pending.push(id);
    else {
      batches.set(quantum, [id]);
      void context
        .suspend((quantum * 128) / context.sampleRate)
        .then(async () => {
          try {
            for (const key of batches.get(quantum) ?? []) {
              const task = jobs.get(key);
              jobs.delete(key);
              task?.();
            }
          } catch (failure) {
            error ??= failure;
          }
          batches.delete(quantum);
          if (context.state === 'suspended') await context.resume();
        })
        .catch((failure: unknown) => {
          error ??= failure;
        });
    }
    return id;
  };
  window.setTimeout = ((callback: TimerHandler, delay = 0, ...args: unknown[]) => {
    if (typeof callback !== 'function') throw new Error('Audio fixture permits function timers only');
    return schedule(() => Reflect.apply(callback, undefined, args), delay);
  }) as typeof window.setTimeout;
  window.clearTimeout = (id) => {
    if (typeof id === 'number') jobs.delete(id);
  };
  return {
    schedule,
    pending: () => jobs.size,
    check() {
      if (error) throw error;
    },
    restore() {
      window.setTimeout = originalSet;
      window.clearTimeout = originalClear;
    },
  };
}
