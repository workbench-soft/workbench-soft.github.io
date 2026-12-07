export async function installPreviewProbe(page, mode) {
  await page.addInitScript((mode) => {
    const NativeWorker = window.Worker;
    const probe = { created: 0, requests: 0, replies: 0, terminated: 0 };
    window.__paintPreviewProbe = probe;
    window.Worker = new Proxy(NativeWorker, {
      construct(target, args) {
        if (!String(args[0]).includes('color-correction-preview')) return Reflect.construct(target, args);
        probe.created++;
        if (mode === 'unavailable') throw new Error('Preview worker unavailable in test');
        const worker = Reflect.construct(target, args);
        const post = worker.postMessage.bind(worker);
        const terminate = worker.terminate.bind(worker);
        worker.postMessage = (message, ...transfer) => {
          if (message.kind === 'calculate') probe.requests++;
          post(message, ...transfer);
        };
        worker.terminate = () => {
          probe.terminated++;
          terminate();
        };
        worker.addEventListener('message', (event) => {
          if (event.data?.result) probe.replies++;
        });
        return worker;
      },
    });
  }, mode);
}

export function previewProbe(page) {
  return page.evaluate(() => ({ ...window.__paintPreviewProbe }));
}
