// Playwright 1.51 treats an async waitForFunction predicate's Promise as truthy.
// Poll the evaluated value instead, with one deadline for reads and intervals.
export async function waitForBrowser(
  page,
  predicate,
  argument,
  { timeout = 20000, polling = 100, label = 'Browser condition' } = {},
) {
  let timer, interval;
  const expired = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeout} ms`)), timeout);
  });
  try {
    for (;;) {
      const value = await Promise.race([page.evaluate(predicate, argument), expired]);
      if (value) return value;
      await Promise.race([
        new Promise((resolve) => {
          interval = setTimeout(resolve, polling);
        }),
        expired,
      ]);
    }
  } finally {
    clearTimeout(timer);
    clearTimeout(interval);
  }
}
