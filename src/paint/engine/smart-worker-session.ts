import type { SmartPrompt, SmartWorker } from './smart-selection-session-types.js';

export function createSmartWorkerSession(createWorker: () => SmartWorker) {
  let worker: SmartWorker | null = null;
  let sentKey: string | null = null;
  return {
    current: () => worker,
    acquire: () => (worker ??= createWorker()),
    invalidatePixels() {
      sentKey = null;
    },
    send(prompt: SmartPrompt, pixels: () => Uint8ClampedArray<ArrayBuffer>) {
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
