// Coalesce bursts, but never lose a commit notification received during a read.
export function campaignRefreshQueue(run: () => Promise<void>) {
  let active: Promise<void> | undefined;
  let pending = false;
  return function refresh(): Promise<void> {
    pending = true;
    if (active) return active;
    active = Promise.resolve().then(async () => {
      try {
        do {
          pending = false;
          await run();
        } while (pending);
      } finally {
        active = undefined;
      }
    });
    return active;
  };
}
