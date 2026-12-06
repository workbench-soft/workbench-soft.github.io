// Generated from src/paint/engine/smart-worker-session.ts. Do not edit directly.
export function createSmartWorkerSession(createWorker) {
  let worker = null;
  let sentKey = null;
  return {
    current: () => worker,
    acquire: () => (worker ??= createWorker()),
    invalidatePixels() {
      sentKey = null;
    },
    send(prompt, pixels) {
      if (!worker) return;
      if (sentKey === prompt.key) worker.postMessage(prompt);
      else {
        const rgba = pixels();
        worker.postMessage({ ...prompt, rgba }, [rgba.buffer]);
        sentKey = prompt.key;
      }
    },
    reset() {
      const previous = worker;
      worker = null;
      sentKey = null;
      if (!previous) return;
      previous.onmessage = null;
      previous.onerror = null;
      previous.onmessageerror = null;
      previous.terminate();
    },
  };
}
