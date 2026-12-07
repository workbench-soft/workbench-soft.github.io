import type { SmartWorker } from '../engine/smart-selection-session-types.js';

export function createSmartWorker(): SmartWorker {
  const worker = new Worker(new URL('./smart-selection-worker.js', location.href), { type: 'module' });
  const adapter: SmartWorker = {
    onmessage: null,
    onerror: null,
    onmessageerror: null,
    terminate: () => worker.terminate(),
    postMessage: (prompt, transfer = []) => worker.postMessage(prompt, transfer),
  };
  worker.onmessage = (event) => adapter.onmessage?.(event);
  worker.onerror = (event) => adapter.onerror?.(event);
  worker.onmessageerror = () => adapter.onmessageerror?.();
  return adapter;
}
