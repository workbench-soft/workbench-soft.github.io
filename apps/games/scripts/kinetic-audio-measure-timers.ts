export function measuredTimers() {
  const originalSet = window.setTimeout;
  const originalClear = window.clearTimeout;
  const jobs = new Map<number, () => void>();
  let scheduled = 0;
  window.setTimeout = ((callback: TimerHandler, _delay = 0, ...args: unknown[]) => {
    if (typeof callback !== 'function') throw new Error('Audio fixture permits function timers only');
    const id = ++scheduled;
    jobs.set(id, () => Reflect.apply(callback, undefined, args));
    return id;
  }) as typeof window.setTimeout;
  window.clearTimeout = (id) => {
    if (typeof id === 'number') jobs.delete(id);
  };
  return {
    count: () => scheduled,
    pending: () => jobs.size,
    async flush() {
      const batch = [...jobs.values()];
      jobs.clear();
      for (const callback of batch) callback();
      await Promise.resolve();
      await Promise.resolve();
    },
    restore() {
      window.setTimeout = originalSet;
      window.clearTimeout = originalClear;
    },
  };
}
