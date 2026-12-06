// Wrap only the actual Auto worker. Hold a real result until the test releases it.
export async function observeAutoWorker(page, mode = 'normal') {
  await page.evaluate((mode) => {
    const NativeWorker = window.Worker;
    const probe = { created: 0, terminated: 0, replies: 0, release: null };
    window.__paintAutoProbe = probe;
    window.Worker = new Proxy(NativeWorker, {
      construct(target, args) {
        if (!String(args[0]).includes('color-correction-auto')) return Reflect.construct(target, args);
        probe.created++;
        if (mode === 'unavailable') throw new Error('Auto worker unavailable in test');
        const actual = Reflect.construct(target, args);
        const wrapper = {
          onmessage: null,
          onmessageerror: null,
          onerror: null,
          postMessage(work) {
            actual.postMessage(work);
          },
          terminate() {
            probe.terminated++;
            actual.terminate();
          },
        };
        actual.addEventListener('message', (event) => {
          probe.replies++;
          const callback = wrapper.onmessage;
          probe.release = () => callback?.(event);
          if (mode === 'normal') probe.release();
        });
        actual.addEventListener('error', (event) => wrapper.onerror?.(event));
        actual.addEventListener('messageerror', (event) => wrapper.onmessageerror?.(event));
        return wrapper;
      },
    });
  }, mode);
}

export async function autoProbe(page) {
  return page.evaluate(() => {
    const { created, terminated, replies } = window.__paintAutoProbe;
    return { created, terminated, replies };
  });
}

export async function releaseAutoReply(page) {
  await page.evaluate(() => window.__paintAutoProbe.release?.());
}
